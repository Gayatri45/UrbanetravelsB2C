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
  Share2
} from "lucide-react"
import { useState, useEffect, useRef } from "react"
import jsPDF from "jspdf"
import { renderToString } from "react-dom/server"
import urbaneLogo from "../assets/logo.png"
import { AirCancelTicketingReq, AirTicketingReq, saveCorporateSellPrice } from "../api/api"
import html2canvas from "html2canvas"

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

  useEffect(() => {
    const context = JSON.parse(sessionStorage.getItem("bookingContext") || "{}")
    console.log("Booking Context:", context)
    setBookingContext(context)
  }, [])

  useEffect(() => {
    const storedValue = sessionStorage.getItem("ticketResponse")

    if (!storedValue) {
      console.error("ticketResponse not found in sessionStorage")
      setSuccessMessage("No booking data found. Please try again.")
      return
    }

    try {
      const response = JSON.parse(storedValue)
      console.log("Parsed response:", response)

      const responseArray = Array.isArray(response) ? response : [response]
      const universalRecords = responseArray
        .map(res => res?.["UniversalRecordRetrieveRsp"]?.["universal:UniversalRecord"])
        .filter(Boolean)
      const universalRecordArray = universalRecords.flatMap(record => 
        Array.isArray(record) ? record : [record]
      )

      if (universalRecordArray.length === 0) {
        console.error("No UniversalRecord found in response")
        setSuccessMessage("No booking data available.")
        return
      }

      setUniversalRecords(universalRecordArray)

      const newRecordData = {}
      universalRecordArray.forEach(record => {
        const locatorCode = record?.LocatorCode
        const gdslocatorCode = record?.["universal:ProviderReservationInfo"]?.LocatorCode || "N/A"
        const airReservations = Array.isArray(record?.["air:AirReservation"])
          ? record["air:AirReservation"]
          : record?.["air:AirReservation"]
            ? [record["air:AirReservation"]]
            : []
        const travelers = Array.isArray(record?.["common_v52_0:BookingTraveler"])
          ? record["common_v52_0:BookingTraveler"]
          : record?.["common_v52_0:BookingTraveler"]
            ? [record["common_v52_0:BookingTraveler"]]
            : []
        const freeSeats = Array.isArray(record?.["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"])
          ? record["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"]
          : record?.["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"]
            ? [record["common_v52_0:BookingTraveler"]["common_v52_0:AirSeatAssignment"]]
            : []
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
          isCancelling: false
        }
      })
      setRecordData(newRecordData)
    } catch (error) {
      console.error("Error parsing ticketResponse:", error)
      setSuccessMessage("Failed to load booking data. Please try again.")
    }
  }, [])

  const getSeatForSegment = (segmentKey, freeSeats, optionalServices) => {
    const seatService = optionalServices.find(
      service =>
        service.Type === "PreReservedSeatAssignment" &&
        service?.["common_v52_0:ServiceData"]?.AirSegmentRef === segmentKey
    )

    const free = Array.isArray(freeSeats) ? freeSeats : freeSeats ? [freeSeats] : []
    const freeSeat = free.find(seat => seat.SegmentRef === segmentKey)

    return seatService?.["common_v52_0:ServiceData"]?.Data || freeSeat?.Seat || "Preferred Seats"
  }

  // const generatePDFfromHTML = async (html) => {
  //   const response = await fetch('http://192.168.1.6:3000/api/generate-pdf', {
  //     method: 'POST',
  //     headers: { 'Content-Type': 'application/json' },
  //     body: JSON.stringify({ html }),
  //   })
  //   if (!response.ok) throw new Error('Failed to generate PDF')
  //   return await response.blob()
  // }

  // const uploadPDF = async (blob, locatorCode, type) => {
  //   const formData = new FormData()
  //   formData.append('file', blob, `${locatorCode}_${type}.pdf`)
  //   const res = await fetch('http://192.168.1.6:3000/api/upload', {
  //     method: 'POST',
  //     body: formData
  //   })
  //   const data = await res.json()
  //   if (!data.success) throw new Error('Upload failed')
  //   return data.path
  // }

  const generatePDFfromHTML = async (html) => {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const tempDiv = document.createElement('div');
    tempDiv.style.position = 'absolute';
    tempDiv.style.left = '-9999px';
    tempDiv.style.width = '210mm';
    tempDiv.style.padding = '0';
    tempDiv.style.margin = '0';
    tempDiv.innerHTML = html;
    document.body.appendChild(tempDiv);

    await pdf.html(tempDiv, {
      x: 0,
      y: 0,
      html2canvas: {
        scale: 0.264, // Adjust scale for A4 (approx 96dpi / 25.4 = ~3.78 px/mm, inverse ~0.264)
      },
      margin: [0, 0, 0, 0],
      autoPaging: 'text'
    });

    document.body.removeChild(tempDiv);
    return pdf.output('blob');
  };

  const uploadPDF = async (blob, locatorCode, type) => {
    const formData = new FormData()
    formData.append('file', blob, `${locatorCode}_${type}.pdf`)
    const res = await fetch('http://192.168.1.6:3000/api/upload', {
      method: 'POST',
      body: formData
    })
    const data = await res.json()
    if (!data.success) throw new Error('Upload failed')
    return data.path
  }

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

  const handleGenerateClientPDF = async (locatorCode) => {
    const data = recordData[locatorCode]
    const { bookingTravelers, airReservations, gdspnr, airlinepnr, optionalServices, optionalServiceTotal } = data
    const segments = airReservations.flatMap(res => Array.isArray(res["air:AirSegment"]) ? res["air:AirSegment"] : [res["air:AirSegment"]])

    try {
      const html = generateFlightInvoiceHTML(false, recordData, locatorCode, bookingTravelers, segments, gdspnr, airlinepnr, airReservations, optionalServices, optionalServiceTotal)
      const blob = await generatePDFfromHTML(html)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `client_pnr_confirmation_${gdspnr || "unknown"}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Error generating client PDF:', err)
      setError('Failed to generate client PDF')
      setTimeout(() => setError(''), 3000)
    }
  }

  const handleGenerateAccountantPDF = async (locatorCode) => {
    const data = recordData[locatorCode]
    const { bookingTravelers, airReservations, gdspnr, airlinepnr, optionalServices, optionalServiceTotal } = data
    const segments = airReservations.flatMap(res => Array.isArray(res["air:AirSegment"]) ? res["air:AirSegment"] : [res["air:AirSegment"]])

    try {
      const html = generateFlightInvoiceHTML(true, recordData, locatorCode, bookingTravelers, segments, gdspnr, airlinepnr, airReservations, optionalServices, optionalServiceTotal)
      const blob = await generatePDFfromHTML(html)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `accountant_pnr_confirmation_${gdspnr || "unknown"}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Error generating accountant PDF:', err)
      setError('Failed to generate accountant PDF')
      setTimeout(() => setError(''), 3000)
    }
  }

  const handleSendToWhatsAppGroup = async (locatorCode) => {
    const data = recordData[locatorCode]
    const { bookingTravelers, airReservations, gdspnr, airlinepnr, optionalServices, optionalServiceTotal } = data
    const segments = airReservations.flatMap(res => Array.isArray(res["air:AirSegment"]) ? res["air:AirSegment"] : [res["air:AirSegment"]])

    try {
      const html = generateFlightInvoiceHTML(false, recordData, locatorCode, bookingTravelers, segments, gdspnr, airlinepnr, airReservations, optionalServices, optionalServiceTotal)
      const blob = await generatePDFfromHTML(html)
      const path = await uploadPDF(blob, locatorCode, 'client_ticket')
      const pdfUrl = `http://192.168.1.6:3000${path}`
      const text = `Ticket copy: ${pdfUrl}`
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank')
    } catch (err) {
      console.error('Error sending to WhatsApp:', err)
      setError('Failed to prepare ticket for WhatsApp')
      setTimeout(() => setError(''), 3000)
    }
  }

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

        console.log(pricingInfo);
        console.log(pricingInfo?.Key)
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

  const formatPrice = (price) => {
    if (typeof price === "string") {
      return Number.parseFloat(price.replace(/[^\d.]/g, "") || 0).toLocaleString()
    }
    return Number.parseFloat(price || 0).toLocaleString()
  }

  const handleImageChange = (locatorCode, e) => {
    const file = e.target.files[0]
    if (file) {
      setImageFiles(prev => ({ ...prev, [locatorCode]: file }))
    }
  }

  // const handleUploadImage = async (locatorCode) => {
  //   const file = imageFiles[locatorCode];
  //   if (!file) {
  //     console.warn(`No image file found for ${locatorCode}`);
  //     setError("No image selected");
  //     setTimeout(() => setError(""), 3000);
  //     return;
  //   }

  //   setIsUploading(prev => ({ ...prev, [locatorCode]: true }));

  //   try {
  //     console.log(`Uploading image for ${locatorCode}:`, file.name);
  //     const formData = new FormData();
  //     formData.append('image', file, `${locatorCode}_${file.name}`);

  //     const res = await fetch('http://192.168.1.6:3000/api/upload', {
  //       method: 'POST',
  //       body: formData
  //     });

  //     const data = await res.json();
  //     console.log(`Uploaded path for ${locatorCode}:`, data.path);

  //     // if (data.success && data.path) {
  //       setUploadedImages(prev => ({ ...prev, [locatorCode]: data.path }));
  //       setSuccessMessage(`Image uploaded successfully for PNR ${locatorCode}!`);
  //       setTimeout(() => setSuccessMessage(""), 3000);
  //   //   } else {
  //   //     throw new Error("Invalid response from server");
  //   //   }
  //   } catch (err) {
  //     console.error(`Error uploading image for ${locatorCode}:`, err);
  //     setError(`Failed to upload image for PNR ${locatorCode}: ${err.message}`);
  //     setTimeout(() => setError(""), 3000);
  //   } finally {
  //     setIsUploading(prev => ({ ...prev, [locatorCode]: false }));
  //   }
  // }

  // const handleUploadImage = async (locatorCode) => {
  //   const file = imageFiles[locatorCode];
  //   if (!file) {
  //     console.warn(`No image file found for ${locatorCode}`);
  //     setError("No image selected");
  //     setTimeout(() => setError(""), 3000);
  //     return;
  //   }

  //   setIsUploading(prev => ({ ...prev, [locatorCode]: true }));

  //   try {
  //     console.log(`Uploading image for ${locatorCode}:`, file.name);
  //     const formData = new FormData();
  //     formData.append('image', file, `${locatorCode}_${file.name}`);

  //     const res = await fetch('http://192.168.1.6:3000/api/upload', {
  //       method: 'POST',
  //       body: formData
  //     });

  //     // if (!res.ok) {
  //     //   throw new Error(`Upload failed with status ${res.status}`);
  //     // }

  //     const data = await res.json();
  //     console.log(`Uploaded path for ${locatorCode}:`, data.path);

  //     if (data.success && data.path) {
  //       setUploadedImages(prev => ({ ...prev, [locatorCode]: data.path }));
  //       setSuccessMessage(`Image uploaded successfully for PNR ${locatorCode}!`);
  //       setTimeout(() => setSuccessMessage(""), 3000);
  //     } else {
  //       throw new Error("Invalid response from server");
  //     }
  //   } catch (err) {
  //     console.error(`Error uploading image for ${locatorCode}:`, err);
  //     setError(`Failed to upload image for PNR ${locatorCode}: ${err.message}`);
  //     setTimeout(() => setError(""), 3000);
  //   } finally {
  //     setIsUploading(prev => ({ ...prev, [locatorCode]: false }));
  //   }
  // }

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

      const res = await fetch("http://192.168.1.6:3000/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      console.log("Server response:", data);

      if (data.success) {
        setUploadedImages(prev => ({ ...prev, [locatorCode]: data.path }));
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

  const MarkupInput = ({ label, category, baseAmount, icon: Icon, locatorCode }) => {
    const [inputError, setInputError] = useState("")
    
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
                value={markupData[locatorCode]?.[category] ?? ''}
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

          {universalRecords.map((record, recordIndex) => {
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
    </div>
  )
}

const TicketSuccessPDF = ({ isAccountant = false, data, buttonText, buttonClass, disabled }) => {
  const contentRef = useRef(null)
  const {
    locatorCode,
    travelers,
    segments,
    gdspnr,
    airlinepnr,
    airReservations,
    freeSeats,
    optionalServices,
    optionalServiceTotal,
    bookingContext,
  } = data

  const getSeatForSegment = (segmentKey, freeSeats, optionalServices) => {
    const seatService = optionalServices.find(
      service =>
        service.Type === "PreReservedSeatAssignment" &&
        service?.["common_v52_0:ServiceData"]?.AirSegmentRef === segmentKey
    )

    const free = Array.isArray(freeSeats) ? freeSeats : freeSeats ? [freeSeats] : []
    const freeSeat = free.find(seat => seat.SegmentRef === segmentKey)

    return seatService?.["common_v52_0:ServiceData"]?.Data || freeSeat?.Seat || "Preferred Seats"
  }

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

  // const handleDownload = async () => {
  //   const pdf = new jsPDF('p', 'mm', 'a4')
  //   await pdf.html(contentRef.current, {
  //     x: 0,
  //     y: 0,
  //     html2canvas: {
  //       scale: 0.264,
  //     },
  //     margin: [0, 0, 0, 0],
  //     autoPaging: 'text'
  //   })
  //   pdf.save(`${isAccountant ? 'accountant' : 'client'}_pnr_confirmation_${gdspnr || "unknown"}.pdf`)
  // }

  const handleDownload = async () => {
    const canvas = await html2canvas(contentRef.current, {
      scale: 2, // better quality
    })
    const imgData = canvas.toDataURL("image/png")

    const pdf = new jsPDF("p", "mm", "a4")
    const imgProps = pdf.getImageProperties(imgData)
    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight)
    pdf.save(`${isAccountant ? "accountant" : "client"}_pnr_confirmation_${gdspnr || "unknown"}.pdf`)
  }
  return (
    <>
      <button
        onClick={handleDownload}
        disabled={disabled}
        className={buttonClass || `flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${isAccountant ? "bg-indigo-600 hover:bg-indigo-700" : "bg-blue-600 hover:bg-blue-700"} ${disabled ? "bg-slate-400 cursor-not-allowed" : ""}`}
      >
        <Download className="w-5 h-5" />
        {buttonText || `Download ${isAccountant ? 'Accountant' : 'Client'} PDF`}
      </button>

      <div
        ref={contentRef}
        className="font-sans text-gray-800"
        // style={{
        //   position: 'absolute',
        //   left: '-9999px',
        //   width: '210mm',
        //   padding: 0,
        //   margin: 0,
        // }}
        style={{
          position: "absolute",
          left: "-9999px",
          width: "210mm",
          backgroundColor: "#ffffff", // force safe hex
          color: "#000000",
        }}
      >
        <header className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-10 text-center rounded-xl">
          <img src={urbaneLogo} alt="Urbane Logo" className="h-16 mx-auto mb-4" />
          <h1 className="text-4xl font-bold">Flight Confirmation</h1>
          <div className="float-right bg-white/10 backdrop-blur-sm p-4 rounded-lg text-right">
            <p className="text-sm mb-1">GDS PNR: {gdspnr || "N/A"}</p>
            <p className="text-sm">Airline PNR: {airlinepnr || "N/A"}</p>
          </div>
        </header>

        <section className="my-5 p-5 bg-gray-50 rounded-lg border border-gray-200">
          <h2 className="text-2xl font-bold text-blue-600 mb-4">Corporate & Project Information</h2>
          <p className="mb-2"><strong>Corporate Staff:</strong> {bookingContext?.staffInfo?.name || "N/A"}</p>
          <p className="mb-2"><strong>Email:</strong> {bookingContext?.staffInfo?.email || "N/A"}</p>
          <p className="mb-2"><strong>Production:</strong> {bookingContext?.productionInfo?.productionName || "N/A"}</p>
          <p className="mb-2"><strong>Project:</strong> {bookingContext?.project?.name || "N/A"}</p>
          {gst && (
            <>
              <h3 className="text-xl font-semibold mt-4 mb-2">GST Information</h3>
              <p className="mb-2"><strong>GST Number:</strong> {gst.gstNumber}</p>
              <p className="mb-2"><strong>Company Name:</strong> {gst.gstCompanyName}</p>
              <p className="mb-2"><strong>Address:</strong> {gst.gstAddress}, {gst.gstArea}, {gst.gstCity} - {gst.gstPostalCode}</p>
              <p className="mb-2"><strong>Email:</strong> {gst.gstEmail}</p>
              <p className="mb-2"><strong>Phone:</strong> {gst.gstPhoneNumber}</p>
            </>
          )}
        </section>

        <section className="my-5 p-5 bg-gray-50 rounded-lg border border-gray-200">
          <h2 className="text-2xl font-bold text-blue-600 mb-4">Passenger Information</h2>
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-blue-600 text-white">
                <th className="p-3 border border-gray-200 text-left">Full Name</th>
                <th className="p-3 border border-gray-200 text-left">Contact Number</th>
                <th className="p-3 border border-gray-200 text-left">Email Address</th>
                <th className="p-3 border border-gray-200 text-left">Passenger Type</th>
              </tr>
            </thead>
            <tbody>
              {travelers.map((traveler, index) => (
                <tr key={index} className="even:bg-gray-100">
                  <td className="p-3 border border-gray-200">
                    {traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} {traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} {traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}
                  </td>
                  <td className="p-3 border border-gray-200">{traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"}</td>
                  <td className="p-3 border border-gray-200">{traveler?.["common_v52_0:Email"]?.EmailID || "N/A"}</td>
                  <td className="p-3 border border-gray-200">{traveler?.TravelerType || "N/A"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="my-5 p-5 bg-gray-50 rounded-lg border border-gray-200">
          <h2 className="text-2xl font-bold text-blue-600 mb-4">Flight Itinerary</h2>
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-blue-600 text-white">
                <th className="p-3 border border-gray-200 text-left">Flight</th>
                <th className="p-3 border border-gray-200 text-left">Seat</th>
              </tr>
            </thead>
            <tbody>
              {segments.map((segment, index) => (
                <tr key={index} className="even:bg-gray-100">
                  <td className="p-3 border border-gray-200">
                    {segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"} ({segment?.Origin || "N/A"} → {segment?.Destination || "N/A"})
                  </td>
                  <td className="p-3 border border-gray-200">
                    {getSeatForSegment(segment?.Key, freeSeats, optionalServices)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="my-5 p-5 bg-gray-50 rounded-lg border border-gray-200">
          <h2 className="text-2xl font-bold text-blue-600 mb-4">Flight Schedule</h2>
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-blue-600 text-white">
                <th className="p-3 border border-gray-200 text-left">Flight</th>
                <th className="p-3 border border-gray-200 text-left">Departure</th>
                <th className="p-3 border border-gray-200 text-left">Arrival</th>
                <th className="p-3 border border-gray-200 text-left">Duration</th>
                <th className="p-3 border border-gray-200 text-left">Class</th>
              </tr>
            </thead>
            <tbody>
              {segments.map((segment, index) => (
                <tr key={index} className="even:bg-gray-100">
                  <td className="p-3 border border-gray-200">{segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"}</td>
                  <td className="p-3 border border-gray-200">{segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A"}</td>
                  <td className="p-3 border border-gray-200">{segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A"}</td>
                  <td className="p-3 border border-gray-200">{segment?.TravelTime || "N/A"} min</td>
                  <td className="p-3 border border-gray-200">{segment?.CabinClass || "N/A"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {isAccountant && (
          <section className="my-5 p-5 bg-gray-50 rounded-lg border border-gray-200">
            <h2 className="text-2xl font-bold text-blue-600 mb-4">Pricing Details</h2>
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-blue-600 text-white">
                  <th className="p-3 border border-gray-200 text-left">Description</th>
                  <th className="p-3 border border-gray-200 text-left">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr className="even:bg-gray-100">
                  <td className="p-3 border border-gray-200">Base Price</td>
                  <td className="p-3 border border-gray-200">INR{totalBase.toFixed(2)}</td>
                </tr>
                <tr className="even:bg-gray-100">
                  <td className="p-3 border border-gray-200">Taxes & Fees</td>
                  <td className="p-3 border border-gray-200">INR{totalTaxes.toFixed(2)}</td>
                </tr>
                <tr className="even:bg-gray-100">
                  <td className="p-3 border border-gray-200">Total Amount</td>
                  <td className="p-3 border border-gray-200">INR{totalAmount.toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          </section>
        )}

        {isAccountant && optionalServices.length > 0 && (
          <section className="my-5 p-5 bg-gray-50 rounded-lg border border-gray-200">
            <h2 className="text-2xl font-bold text-blue-600 mb-4">Additional Services</h2>
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-blue-600 text-white">
                  <th className="p-3 border border-gray-200 text-left">Service</th>
                  <th className="p-3 border border-gray-200 text-left">Price</th>
                </tr>
              </thead>
              <tbody>
                {optionalServices.map((service, index) => (
                  <tr key={index} className="even:bg-gray-100">
                    <td className="p-3 border border-gray-200">{service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A"}</td>
                    <td className="p-3 border border-gray-200">{service?.TotalPrice || "N/A"}</td>
                  </tr>
                ))}
                <tr className="even:bg-gray-100">
                  <td className="p-3 border border-gray-200">Total Services</td>
                  <td className="p-3 border border-gray-200">{optionalServiceTotal?.TotalPrice || "N/A"}</td>
                </tr>
              </tbody>
            </table>
          </section>
        )}
      </div>
    </>
  )
}

export default TicketingSuccess


const TicketingSuccesslestesyt = () => {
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

  useEffect(() => {
    const context = JSON.parse(sessionStorage.getItem("bookingContext") || "{}")
    console.log("Booking Context:", context)
    setBookingContext(context)
  }, [])

  useEffect(() => {
    const storedValue = sessionStorage.getItem("ticketResponse")

    if (!storedValue) {
      console.error("ticketResponse not found in sessionStorage")
      setSuccessMessage("No booking data found. Please try again.")
      return
    }

    try {
      const response = JSON.parse(storedValue)
      console.log("Parsed response:", response)

      const responseArray = Array.isArray(response) ? response : [response]
      const universalRecords = responseArray
        .map(res => res?.["UniversalRecordRetrieveRsp"]?.["universal:UniversalRecord"])
        .filter(Boolean)
      const universalRecordArray = universalRecords.flatMap(record => 
        Array.isArray(record) ? record : [record]
      )

      if (universalRecordArray.length === 0) {
        console.error("No UniversalRecord found in response")
        setSuccessMessage("No booking data available.")
        return
      }

      setUniversalRecords(universalRecordArray)

      const newRecordData = {}
      universalRecordArray.forEach(record => {
        const locatorCode = record?.LocatorCode
        const gdslocatorCode = record?.["universal:ProviderReservationInfo"]?.LocatorCode || "N/A"
        const airReservations = Array.isArray(record?.["air:AirReservation"])
          ? record["air:AirReservation"]
          : record?.["air:AirReservation"]
            ? [record["air:AirReservation"]]
            : []
        const travelers = Array.isArray(record?.["common_v52_0:BookingTraveler"])
          ? record["common_v52_0:BookingTraveler"]
          : record?.["common_v52_0:BookingTraveler"]
            ? [record["common_v52_0:BookingTraveler"]]
            : []
        const freeSeats = Array.isArray(record?.["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"])
          ? record["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"]
          : record?.["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"]
            ? [record["common_v52_0:BookingTraveler"]["common_v52_0:AirSeatAssignment"]]
            : []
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
          isCancelling: false
        }
      })
      setRecordData(newRecordData)
    } catch (error) {
      console.error("Error parsing ticketResponse:", error)
      setSuccessMessage("Failed to load booking data. Please try again.")
    }
  }, [])

  const getSeatForSegment = (segmentKey, freeSeats, optionalServices) => {
    const seatService = optionalServices.find(
      service =>
        service.Type === "PreReservedSeatAssignment" &&
        service?.["common_v52_0:ServiceData"]?.AirSegmentRef === segmentKey
    )

    const free = Array.isArray(freeSeats) ? freeSeats : freeSeats ? [freeSeats] : []
    const freeSeat = free.find(seat => seat.SegmentRef === segmentKey)

    return seatService?.["common_v52_0:ServiceData"]?.Data || freeSeat?.Seat || "Preferred Seats"
  }

  const generatePDFfromHTML = async (html) => {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const tempDiv = document.createElement('div');
    tempDiv.style.position = 'absolute';
    tempDiv.style.left = '-9999px';
    tempDiv.style.width = '210mm';
    tempDiv.style.padding = '0';
    tempDiv.style.margin = '0';
    tempDiv.innerHTML = html;
    document.body.appendChild(tempDiv);

    const canvas = await html2canvas(tempDiv, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      logging: false,
    });

    document.body.removeChild(tempDiv);

    const imgData = canvas.toDataURL('image/png');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    const ratio = pdfWidth / imgWidth;
    const scaledWidth = pdfWidth;
    const scaledHeight = imgHeight * ratio;

    let position = 0;
    pdf.addImage(imgData, 'PNG', 0, position, scaledWidth, scaledHeight);
    let heightLeft = scaledHeight - pdfHeight;

    while (heightLeft > 0) {
      pdf.addPage();
      position -= pdfHeight;
      pdf.addImage(imgData, 'PNG', 0, position, scaledWidth, scaledHeight);
      heightLeft -= pdfHeight;
    }

    return pdf.output('blob');
  };

  const uploadPDF = async (blob, locatorCode, type) => {
    const formData = new FormData()
    formData.append('file', blob, `${locatorCode}_${type}.pdf`)
    const res = await fetch('http://192.168.1.6:3000/api/upload', {
      method: 'POST',
      body: formData
    })
    const data = await res.json()
    if (!data.success) throw new Error('Upload failed')
    return data.path
  }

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

  const handleGenerateClientPDF = async (locatorCode) => {
    const data = recordData[locatorCode]
    const { bookingTravelers, airReservations, gdspnr, airlinepnr, optionalServices, optionalServiceTotal } = data
    const segments = airReservations.flatMap(res => Array.isArray(res["air:AirSegment"]) ? res["air:AirSegment"] : [res["air:AirSegment"]])

    try {
      const html = generateFlightInvoiceHTML(false, recordData, locatorCode, bookingTravelers, segments, gdspnr, airlinepnr, airReservations, optionalServices, optionalServiceTotal)
      const blob = await generatePDFfromHTML(html)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `client_pnr_confirmation_${gdspnr || "unknown"}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Error generating client PDF:', err)
      setError('Failed to generate client PDF')
      setTimeout(() => setError(''), 3000)
    }
  }

  const handleGenerateAccountantPDF = async (locatorCode) => {
    const data = recordData[locatorCode]
    const { bookingTravelers, airReservations, gdspnr, airlinepnr, optionalServices, optionalServiceTotal } = data
    const segments = airReservations.flatMap(res => Array.isArray(res["air:AirSegment"]) ? res["air:AirSegment"] : [res["air:AirSegment"]])

    try {
      const html = generateFlightInvoiceHTML(true, recordData, locatorCode, bookingTravelers, segments, gdspnr, airlinepnr, airReservations, optionalServices, optionalServiceTotal)
      const blob = await generatePDFfromHTML(html)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `accountant_pnr_confirmation_${gdspnr || "unknown"}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Error generating accountant PDF:', err)
      setError('Failed to generate accountant PDF')
      setTimeout(() => setError(''), 3000)
    }
  }

  const handleSendToWhatsAppGroup = async (locatorCode) => {
    const data = recordData[locatorCode]
    const { bookingTravelers, airReservations, gdspnr, airlinepnr, optionalServices, optionalServiceTotal } = data
    const segments = airReservations.flatMap(res => Array.isArray(res["air:AirSegment"]) ? res["air:AirSegment"] : [res["air:AirSegment"]])

    try {
      const html = generateFlightInvoiceHTML(false, recordData, locatorCode, bookingTravelers, segments, gdspnr, airlinepnr, airReservations, optionalServices, optionalServiceTotal)
      const blob = await generatePDFfromHTML(html)
      const path = await uploadPDF(blob, locatorCode, 'client_ticket')
      const pdfUrl = `http://192.168.1.6:3000${path}`
      const text = `Ticket copy: ${pdfUrl}`
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank')
    } catch (err) {
      console.error('Error sending to WhatsApp:', err)
      setError('Failed to prepare ticket for WhatsApp')
      setTimeout(() => setError(''), 3000)
    }
  }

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

        console.log(pricingInfo);
        console.log(pricingInfo?.Key)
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

  const formatPrice = (price) => {
    if (typeof price === "string") {
      return Number.parseFloat(price.replace(/[^\d.]/g, "") || 0).toLocaleString()
    }
    return Number.parseFloat(price || 0).toLocaleString()
  }

  const handleImageChange = (locatorCode, e) => {
    const file = e.target.files[0]
    if (file) {
      setImageFiles(prev => ({ ...prev, [locatorCode]: file }))
    }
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

      const res = await fetch("http://192.168.1.6:3000/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      console.log("Server response:", data);

      if (data.success) {
        setUploadedImages(prev => ({ ...prev, [locatorCode]: data.path }));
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

  const MarkupInput = ({ label, category, baseAmount, icon: Icon, locatorCode }) => {
    const [inputError, setInputError] = useState("")
    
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
                value={markupData[locatorCode]?.[category] ?? ''}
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

          {universalRecords.map((record, recordIndex) => {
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
    </div>
  )
}

const TicketingSuccesssss = () => {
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

  const calculateMarkup = (baseAmount, sellPrice) => {
    return sellPrice - baseAmount
  }

  useEffect(() => {
    const context = JSON.parse(sessionStorage.getItem("bookingContext") || "{}")
    console.log("Booking Context:", context)
    setBookingContext(context)
  }, [])

  useEffect(() => {
    const storedValue = sessionStorage.getItem("ticketResponse")
    if (!storedValue) {
      console.error("ticketResponse not found in sessionStorage")
      setSuccessMessage("No booking data found. Please try again.")
      return
    }

    try {
      const response = JSON.parse(storedValue)
      console.log("Parsed response:", response)

      const responseArray = Array.isArray(response) ? response : [response]
      const universalRecords = responseArray
        .map(res => res?.["UniversalRecordRetrieveRsp"]?.["universal:UniversalRecord"])
        .filter(Boolean)
      const universalRecordArray = universalRecords.flatMap(record => 
        Array.isArray(record) ? record : [record]
      )

      if (universalRecordArray.length === 0) {
        console.error("No UniversalRecord found in response")
        setSuccessMessage("No booking data available.")
        return
      }

      setUniversalRecords(universalRecordArray)

      const newRecordData = {}
      universalRecordArray.forEach(record => {
        const locatorCode = record?.LocatorCode
        const gdslocatorCode = record?.["universal:ProviderReservationInfo"]?.LocatorCode || "N/A"
        const airReservations = Array.isArray(record?.["air:AirReservation"])
          ? record["air:AirReservation"]
          : record?.["air:AirReservation"]
            ? [record["air:AirReservation"]]
            : []
        const travelers = Array.isArray(record?.["common_v52_0:BookingTraveler"])
          ? record["common_v52_0:BookingTraveler"]
          : record?.["common_v52_0:BookingTraveler"]
            ? [record["common_v52_0:BookingTraveler"]]
            : []
        const freeSeats = Array.isArray(record?.["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"])
          ? record["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"]
          : record?.["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"]
            ? [record["common_v52_0:BookingTraveler"]["common_v52_0:AirSeatAssignment"]]
            : []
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
          travelers,
          formOfPayment: record?.["common_v52_0:FormOfPayment"] || null,
          freeSeats,
          optionalServices: optionalServices.map(os => os.services).flat(),
          optionalServiceTotal: optionalServices.find(os => os.total)?.total || null,
          isCancelled: record?.Status === "Cancelled",
          isCancelling: false,
          bookingContext
        }
      })
      setRecordData(newRecordData)
    } catch (error) {
      console.error("Error parsing ticketResponse:", error)
      setSuccessMessage("Failed to load booking data. Please try again.")
    }
  }, [])

  const getSeatForSegment = (segmentKey, freeSeats, optionalServices) => {
    const seatService = optionalServices.find(
      service =>
        service.Type === "PreReservedSeatAssignment" &&
        service?.["common_v52_0:ServiceData"]?.AirSegmentRef === segmentKey
    )

    const free = Array.isArray(freeSeats) ? freeSeats : freeSeats ? [freeSeats] : []
    const freeSeat = free.find(seat => seat.SegmentRef === segmentKey)

    return seatService?.["common_v52_0:ServiceData"]?.Data || freeSeat?.Seat || "Preferred Seats"
  }

  const handleSendToWhatsAppGroup = async (locatorCode) => {
    const data = recordData[locatorCode]
    const { travelers, airReservations, gdspnr, airlinepnr, optionalServices, optionalServiceTotal } = data

    try {
      // Create a temporary div to render the TicketSuccessPDF content
      const pdfRef = document.createElement('div')
      pdfRef.style.position = 'absolute'
      pdfRef.style.left = '-9999px'
      document.body.appendChild(pdfRef)

      // Render the TicketSuccessPDF content to a string
      const pdfContent = (
        <TicketSuccessPDF
          isAccountant={false}
          data={{
            locatorCode,
            travelers,
            segments: airReservations.flatMap(res => Array.isArray(res["air:AirSegment"]) ? res["air:AirSegment"] : [res["air:AirSegment"]]),
            gdspnr,
            airlinepnr,
            airReservations,
            freeSeats: data.freeSeats,
            optionalServices,
            optionalServiceTotal,
            bookingContext
          }}
        />
      )

      // Convert React component to HTML string
      const htmlString = renderToString(pdfContent)
      pdfRef.innerHTML = htmlString

      // Generate PDF
      const pdf = new jsPDF('p', 'mm', 'a4')
      await pdf.html(pdfRef, {
        x: 0,
        y: 0,
        html2canvas: {
          scale: 0.264,
        },
        margin: [0, 0, 0, 0],
        autoPaging: 'text'
      })
      document.body.removeChild(pdfRef)
      const blob = pdf.output('blob')

      // Upload the PDF
      const formData = new FormData()
      formData.append('file', blob, `${locatorCode}_client_ticket.pdf`)
      const res = await fetch('http://192.168.1.6:3000/api/upload', {
        method: 'POST',
        body: formData
      })
      const dataRes = await res.json()
      if (!dataRes.success) throw new Error('Upload failed')
      const pdfUrl = `http://192.168.1.6:3000${dataRes.path}`
      const text = `Ticket copy: ${pdfUrl}`
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank')
    } catch (err) {
      console.error('Error sending to WhatsApp:', err)
      setError('Failed to prepare ticket for WhatsApp')
      setTimeout(() => setError(''), 3000)
    }
  }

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
      console.log("Request data ", requestData)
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
    try {
      const data = recordData[locatorCode]
      const bookingTravelers = data.travelers
      const optionalServices = data.optionalServices
      const airReservations = data.airReservations
      let allAssigned = true

      bookingTravelers.forEach(traveler => {
        const pricingInfo = airReservations.reduce((found, res) => {
          const pricingInfos = Array.isArray(res["air:AirPricingInfo"]) ? res["air:AirPricingInfo"] : [res["air:AirPricingInfo"]]
          return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === traveler.TravelerType)
        }, null)

        const category = `flight_${pricingInfo?.Key}`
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

      const flightKeys = []
      const optionalKeys = []

      for (const key of Object.keys(markupData[locatorCode] || {})) {
        if (key.startsWith("flight_")) {
          flightKeys.push(key)
        } else if (key.startsWith("optional_")) {
          optionalKeys.push(key)
        }
      }

      const flightData = flightKeys.map(flightKey => ({
        id: flightKey.split("flight_")[1],
        value: markupData[locatorCode][flightKey],
      }))

      const optionalData = optionalKeys.length > 0
        ? optionalKeys.map(optionalKey => ({
            id: optionalKey.split("optional_")[1],
            value: markupData[locatorCode][optionalKey],
          }))
        : null

      const respCreateReservation = JSON.parse(sessionStorage.getItem("respCreateReservation") || "{}")

      const requestData = {
        flights: flightData,
        optionals: optionalData,
        bookingContext,
        respCreateReservation
      }

      const responseSellPrice = await saveCorporateSellPrice(requestData)
      console.log("Saved responseSellPrice Response ", responseSellPrice)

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

  const formatPrice = (price) => {
    if (typeof price === "string") {
      return Number.parseFloat(price.replace(/[^\d.]/g, "") || 0).toLocaleString()
    }
    return Number.parseFloat(price || 0).toLocaleString()
  }

  const handleImageChange = (locatorCode, e) => {
    const file = e.target.files[0]
    if (file) {
      setImageFiles(prev => ({ ...prev, [locatorCode]: file }))
    }
  }

  const handleUploadImage = async (locatorCode) => {
    const file = imageFiles[locatorCode]
    if (!file) {
      setError("No image selected")
      setTimeout(() => setError(""), 3000)
      return
    }

    setIsUploading(prev => ({ ...prev, [locatorCode]: true }))

    try {
      const formData = new FormData()
      formData.append("image", file, `${locatorCode}_${file.name}`)

      const res = await fetch("http://192.168.1.6:3000/api/upload", {
        method: "POST",
        body: formData,
      })

      const data = await res.json()
      console.log("Server response:", data)

      if (data.success) {
        setUploadedImages(prev => ({ ...prev, [locatorCode]: data.path }))
        setSuccessMessage(`Image uploaded successfully for PNR ${locatorCode}!`)
        setTimeout(() => setSuccessMessage(""), 3000)
      } else {
        throw new Error(data.message || "Upload failed")
      }
    } catch (err) {
      setError(`Failed to upload image for PNR ${locatorCode}: ${err.message}`)
      setTimeout(() => setError(""), 3000)
    } finally {
      setIsUploading(prev => ({ ...prev, [locatorCode]: false }))
    }
  }

  const MarkupInput = ({ label, category, baseAmount, icon: Icon, locatorCode }) => {
    const [inputError, setInputError] = useState("")
    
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
                value={markupData[locatorCode]?.[category] ?? ''}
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
              {universalRecords.reduce((acc, record) => acc + (recordData[record?.LocatorCode]?.travelers?.length || 0), 0)} traveler(s) confirmed.
            </p>
          </div>

          {universalRecords.map((record, recordIndex) => {
            const locatorCode = record?.LocatorCode
            const data = recordData[locatorCode] || {}
            const { airReservations = [], travelers = [], airlinepnr = "N/A", formOfPayment = null, optionalServices = [], optionalServiceTotal = null, isCancelled = false, isCancelling = false, freeSeats = [] } = data
            const gdspnr = record?.["universal:ProviderReservationInfo"]?.LocatorCode || "N/A"
            const segments = airReservations.reduce((acc, reservation) => {
              const reservationSegments = Array.isArray(reservation?.["air:AirSegment"])
                ? reservation["air:AirSegment"]
                : reservation?.["air:AirSegment"]
                  ? [reservation["air:AirSegment"]]
                  : []
              return [...acc, ...reservationSegments]
            }, [])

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
                    {travelers.map((traveler, travelerIndex) => {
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
                      )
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
                      {travelers.map((traveler, travelerIndex) => {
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
                            travelers.reduce((travelerSum, traveler) => {
                              const travelerType = traveler?.TravelerType || "ADT"
                              const pricingTotal = airReservations.reduce((resSum, reservation) => {
                                const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                                  ? reservation["air:AirPricingInfo"]
                                  : reservation?.["air:AirPricingInfo"]
                                  ? [reservation["air:AirPricingInfo"]]
                                  : []
                                return (
                                  resSum +
                                  pricingInfos.reduce(
                                    (pSum, pInfo) =>
                                      pSum + parseFloat(pInfo?.TotalPrice?.replace("INR", "") || 0),
                                    0
                                  )
                                )
                              }, 0)
                              const optionalTotal = optionalServices.reduce(
                                (optSum, service) =>
                                  optSum + parseFloat(service?.TotalPrice?.replace("INR", "") || 0),
                                0
                              )
                              return travelerSum + pricingTotal + optionalTotal
                            }, 0)
                          )}
                        </div>
                      </div>

                      <div className="border-t border-orange-200 pt-2">
                        <div className="flex justify-between items-center">
                          <div className="font-bold text-xl text-gray-800">Final Total (Sell)</div>
                          <div className="text-3xl font-bold text-orange-600">₹{formatPrice(travelers.reduce((sum, traveler) => {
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
                    <TicketSuccessPDF
                      isAccountant={false}
                      data={{
                        locatorCode,
                        travelers,
                        segments,
                        gdspnr,
                        airlinepnr,
                        airReservations,
                        freeSeats,
                        optionalServices,
                        optionalServiceTotal,
                        bookingContext
                      }}
                      buttonText="Download Client Copy"
                      buttonClass={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"}`}
                      disabled={!uploadedImages[locatorCode]}
                    />

                    <TicketSuccessPDF
                      isAccountant={true}
                      data={{
                        locatorCode,
                        travelers,
                        segments,
                        gdspnr,
                        airlinepnr,
                        airReservations,
                        freeSeats,
                        optionalServices,
                        optionalServiceTotal,
                        bookingContext
                      }}
                      buttonText="Download Accountant Copy"
                      buttonClass={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700"}`}
                      disabled={!uploadedImages[locatorCode]}
                    />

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
    </div>
  )
}

// "use client"

// import { useLocation, Link } from "react-router-dom"
// import {
//   CheckCircle2,
//   Download,
//   Printer,
//   XCircle,
//   Plane,
//   Clock,
//   MapPin,
//   User,
//   Mail,
//   Phone,
//   CreditCard,
//   Users,
//   Star,
//   Percent,
//   Armchair,
//   Gift,
//   Save,
//   CheckCircle,
//   Shield,
//   AlertTriangle,
//   Info,
//   Calendar,
//   Plus,
//   Award,
//   Building,
//   Briefcase,
//   Share2
// } from "lucide-react"
// import { useState, useEffect } from "react"
// import urbaneLogo from "../assets/logo.png"
// import { AirCancelTicketingReq, AirTicketingReq, saveCorporateSellPrice } from "../api/api"
// import jsPDF from "jspdf"

// export default TicketingSuccessdfg

// "use client"

// import { useLocation, Link } from "react-router-dom"
// import {
//   CheckCircle2,
//   Download,
//   Printer,
//   Share2,
//   XCircle,
//   Plane,
//   Clock,
//   MapPin,
//   User,
//   Mail,
//   Phone,
//   CreditCard,
//   Users,
//   Star,
//   Percent,
//   Armchair,
//   Gift,
//   Save,
//   CheckCircle,
//   Shield,
//   AlertTriangle,
//   Info,
//   Calendar,
//   Plus,
//   Award,
//   Building,
//   Briefcase
// } from "lucide-react"
// import { useState, useEffect } from "react"
// import jsPDF from "jspdf"
// import autoTable from "jspdf-autotable"
// import urbaneLogo from "../assets/logo.png"
// import { AirCancelTicketingReq, AirTicketingReq, saveCorporateSellPrice } from "../api/api"

// const TicketingSuccess = () => {
//   const location = useLocation()
//   const { supplierLocatorCode, traceId } = location.state || {}
//   const [universalRecords, setUniversalRecords] = useState([])
//   const [recordData, setRecordData] = useState({})
//   const [successMessage, setSuccessMessage] = useState("")
//   const [isGenerating, setIsGenerating] = useState({})
//   const [tickets, setTickets] = useState({})
//   const [markupData, setMarkupData] = useState({})
//   const [isMarkupSaved, setIsMarkupSaved] = useState({})
//   const [error, setError] = useState("")
//   const [isLoading, setIsLoading] = useState(false)
//   const [bookingContext, setBookingContext] = useState({})
//   const [imageFiles, setImageFiles] = useState({})
//   const [isUploading, setIsUploading] = useState({})
//   const [uploadedImages, setUploadedImages] = useState({})

//   const calculateMarkup = (baseAmount, sellPrice) => {
//     return sellPrice - baseAmount
//   }

//   useEffect(() => {
//     const context = JSON.parse(sessionStorage.getItem("bookingContext") || "{}")
//     console.log("Booking Context:", context)
//     setBookingContext(context)
//   }, [])

//   useEffect(() => {
//     const storedValue = sessionStorage.getItem("ticketResponse")

//     if (!storedValue) {
//       console.error("ticketResponse not found in sessionStorage")
//       setSuccessMessage("No booking data found. Please try again.")
//       return
//     }

//     try {
//       const response = JSON.parse(storedValue)
//       console.log("Parsed response:", response)

//       const responseArray = Array.isArray(response) ? response : [response]
//       const universalRecords = responseArray
//         .map(res => res?.["UniversalRecordRetrieveRsp"]?.["universal:UniversalRecord"])
//         .filter(Boolean)
//       const universalRecordArray = universalRecords.flatMap(record => 
//         Array.isArray(record) ? record : [record]
//       )

//       if (universalRecordArray.length === 0) {
//         console.error("No UniversalRecord found in response")
//         setSuccessMessage("No booking data available.")
//         return
//       }

//       setUniversalRecords(universalRecordArray)

//       const newRecordData = {}
//       universalRecordArray.forEach(record => {
//         const locatorCode = record?.LocatorCode
//         const gdslocatorCode = record?.["universal:ProviderReservationInfo"]?.LocatorCode || "N/A"
//         const airReservations = Array.isArray(record?.["air:AirReservation"])
//           ? record["air:AirReservation"]
//           : record?.["air:AirReservation"]
//             ? [record["air:AirReservation"]]
//             : []
//         const travelers = Array.isArray(record?.["common_v52_0:BookingTraveler"])
//           ? record["common_v52_0:BookingTraveler"]
//           : record?.["common_v52_0:BookingTraveler"]
//             ? [record["common_v52_0:BookingTraveler"]]
//             : []
//         const freeSeats = Array.isArray(record?.["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"])
//           ? record["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"]
//           : record?.["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"]
//             ? [record["common_v52_0:BookingTraveler"]["common_v52_0:AirSeatAssignment"]]
//             : []
//         const optionalServices = airReservations.flatMap(reservation => {
//           const services = reservation?.["air:OptionalServices"]?.["air:OptionalService"]
//           const total = reservation?.["air:OptionalServices"]?.["air:OptionalServicesTotal"]
//           return { services: Array.isArray(services) ? services : services ? [services] : [], total }
//         })
//         newRecordData[locatorCode] = {
//           locatorCode: locatorCode,
//           gdspnr: gdslocatorCode,
//           airlinepnr: airReservations[0]?.["common_v52_0:SupplierLocator"]?.SupplierLocatorCode || "N/A",
//           airReservations,
//           bookingTravelers: travelers,
//           formOfPayment: record?.["common_v52_0:FormOfPayment"] || null,
//           freeSeats,
//           optionalServices: optionalServices.map(os => os.services).flat(),
//           optionalServiceTotal: optionalServices.find(os => os.total)?.total || null,
//           isCancelled: record?.Status === "Cancelled",
//           isCancelling: false
//         }
//       })
//       setRecordData(newRecordData)
//     } catch (error) {
//       console.error("Error parsing ticketResponse:", error)
//       setSuccessMessage("Failed to load booking data. Please try again.")
//     }
//   }, [])

//   const getSeatForSegment = (segmentKey, freeSeats, optionalServices) => {
//     const seatService = optionalServices.find(
//       service =>
//         service.Type === "PreReservedSeatAssignment" &&
//         service?.["common_v52_0:ServiceData"]?.AirSegmentRef === segmentKey
//     )

//     const free = Array.isArray(freeSeats) ? freeSeats : freeSeats ? [freeSeats] : []
//     const freeSeat = free.find(seat => seat.SegmentRef === segmentKey)

//     return seatService?.["common_v52_0:ServiceData"]?.Data || freeSeat?.Seat || "Preferred Seats"
//   }

//   const generateFlightInvoicePDF = (recordData, locatorCode, travelers, segments, gdspnr, airlinepnr, airReservations, optionalServices, optionalServiceTotal) => {
//     const doc = new jsPDF();
//     const pageWidth = doc.internal.pageSize.getWidth();
//     const pageHeight = doc.internal.pageSize.getHeight();
//     const margin = 10;
//     let currentY = margin;

//     doc.setFillColor(37, 99, 235);
//     doc.rect(0, 0, pageWidth, 50, 'F');
//     doc.addImage(urbaneLogo, "PNG", margin, currentY, 40, 20);
//     doc.setFontSize(24);
//     doc.setTextColor(255, 255, 255);
//     doc.text("Urbane", margin + 50, currentY + 15);
//     doc.setFontSize(12);
//     doc.text(`Invoice #${gdspnr || "N/A"}`, pageWidth - margin - 10, currentY + 15, { align: "right" });
//     doc.setFontSize(16);
//     doc.text("Flight Confirmation", margin, currentY + 35);
//     currentY += 50;

//     doc.setFillColor(241, 245, 249);
//     doc.roundedRect(margin, currentY, pageWidth - 2 * margin, 80, 5, 5, 'F');
//     doc.setFillColor(191, 219, 254);
//     doc.circle(margin + 10, currentY + 15, 10, 'F');
//     doc.setFontSize(14);
//     doc.setTextColor(15, 23, 42);
//     doc.text("Corporate & Project Information", margin + 30, currentY + 18);
//     currentY += 25;

//     const corporateTable = [
//       [
//         bookingContext?.cooperateInfo?.name || "N/A",
//         bookingContext?.cooperateInfo?.email || "N/A",
//         bookingContext?.productionInfo?.productionName || "N/A",
//         bookingContext?.project?.name || "N/A"
//       ]
//     ];

//     autoTable(doc, {
//       startY: currentY,
//       head: [["Corporate Staff", "Email", "Production", "Project"]],
//       body: corporateTable,
//       theme: "grid",
//       styles: { fontSize: 8, cellPadding: 2, textColor: [15, 23, 42] },
//       headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 8 },
//       margin: { left: margin + 10, right: margin + 10 },
//       tableWidth: pageWidth - 4 * margin,
//     });
//     currentY = doc.lastAutoTable.finalY + 10;

//     doc.setFillColor(255, 255, 255, 0.1);
//     doc.roundedRect(pageWidth - 80 - margin, currentY, 80, 40, 5, 5, 'F');
//     doc.setFontSize(10);
//     doc.setTextColor(147, 197, 253);
//     doc.text("GDS PNR", pageWidth - 70 - margin, currentY + 10);
//     doc.setFontSize(12);
//     doc.setTextColor(255, 255, 255);
//     doc.text(gdspnr || "N/A", pageWidth - 70 - margin, currentY + 18);
//     doc.setFontSize(10);
//     doc.setTextColor(147, 197, 253);
//     doc.text("Airline PNR", pageWidth - 70 - margin, currentY + 28);
//     doc.setFontSize(11);
//     doc.setTextColor(255, 255, 255);
//     doc.text(airlinepnr || "N/A", pageWidth - 70 - margin, currentY + 36);
//     currentY += 50;

//     doc.setFillColor(241, 245, 249);
//     doc.roundedRect(margin, currentY, pageWidth - 2 * margin, 80, 5, 5, 'F');
//     doc.setFillColor(191, 219, 254);
//     doc.circle(margin + 10, currentY + 15, 10, 'F');
//     doc.setFontSize(14);
//     doc.setTextColor(15, 23, 42);
//     doc.text("Passenger Information", margin + 30, currentY + 18);
//     currentY += 25;

//     const travelerTable = travelers.map(traveler => [
//       `${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}`,
//       traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A",
//       traveler?.["common_v52_0:Email"]?.EmailID || "N/A",
//       traveler?.TravelerType || "N/A"
//     ]);

//     autoTable(doc, {
//       startY: currentY,
//       head: [["Full Name", "Contact Number", "Email Address", "Passenger Type"]],
//       body: travelerTable,
//       theme: "grid",
//       styles: { fontSize: 8, cellPadding: 2, textColor: [15, 23, 42] },
//       headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 8 },
//       margin: { left: margin + 10, right: margin + 10 },
//       tableWidth: pageWidth - 4 * margin,
//     });
//     currentY = doc.lastAutoTable.finalY + 10;

//     doc.setFillColor(219, 234, 254);
//     doc.roundedRect(margin, currentY, pageWidth - 2 * margin, segments.length * 40 + 20, 5, 5, 'F');
//     doc.setFillColor(224, 231, 255);
//     doc.circle(margin + 10, currentY + 15, 10, 'F');
//     doc.setFontSize(14);
//     doc.setTextColor(15, 23, 42);
//     doc.text("Flight Itinerary", margin + 30, currentY + 18);
//     currentY += 25;

//     const itineraryTable = segments.map(segment => [
//       `${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"} (${segment?.Origin || "N/A"} → ${segment?.Destination || "N/A"})`,
//       getSeatForSegment(segment?.Key, recordData[locatorCode]?.freeSeats, recordData[locatorCode]?.optionalServices),
//     ]);

//     autoTable(doc, {
//       startY: currentY,
//       head: [["Flight", "Seat"]],
//       body: itineraryTable,
//       theme: "grid",
//       styles: { fontSize: 8, cellPadding: 2, textColor: [15, 23, 42] },
//       headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 8 },
//       margin: { left: margin + 10, right: margin + 10 },
//       tableWidth: pageWidth - 4 * margin,
//     });
//     currentY = doc.lastAutoTable.finalY + 10;

//     doc.setFillColor(241, 245, 249);
//     doc.roundedRect(margin, currentY, pageWidth - 2 * margin, segments.length * 20 + 30, 5, 5, 'F');
//     doc.setFillColor(167, 243, 208);
//     doc.circle(margin + 10, currentY + 15, 10, 'F');
//     doc.setFontSize(14);
//     doc.setTextColor(15, 23, 42);
//     doc.text("Flight Schedule", margin + 30, currentY + 18);
//     currentY += 25;

//     const scheduleTable = segments.map(segment => [
//       `${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"}`,
//       segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A",
//       segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A",
//       `${segment?.TravelTime || "N/A"} min`,
//       segment?.CabinClass || "N/A",
//     ]);

//     autoTable(doc, {
//       startY: currentY,
//       head: [["Flight", "Departure", "Arrival", "Duration", "Class"]],
//       body: scheduleTable,
//       theme: "grid",
//       styles: { fontSize: 7, cellPadding: 2, textColor: [15, 23, 42] },
//       headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255], fontSize: 7 },
//       margin: { left: margin + 10, right: margin + 10 },
//       tableWidth: pageWidth - 4 * margin,
//     });
//     currentY = doc.lastAutoTable.finalY + 10;

//     doc.setFillColor(204, 251, 241);
//     doc.roundedRect(margin, currentY, pageWidth - 2 * margin, 60, 5, 5, 'F');
//     doc.setFillColor(167, 243, 208);
//     doc.circle(margin + 10, currentY + 15, 10, 'F');
//     doc.setFontSize(14);
//     doc.setTextColor(15, 23, 42);
//     doc.text("Pricing Details", margin + 30, currentY + 18);
//     currentY += 25;

//     let totalBase = 0;
//     let totalTaxes = 0;
//     let totalAmount = 0;
//     airReservations.forEach(reservation => {
//       const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"]) ? reservation["air:AirPricingInfo"] : [reservation["air:AirPricingInfo"]];
//       pricingInfos.forEach(pricing => {
//         totalBase += parseFloat(pricing?.BasePrice?.replace("INR", "") || 0);
//         totalTaxes += parseFloat(pricing?.Taxes?.replace("INR", "") || 0);
//         totalAmount += parseFloat(pricing?.TotalPrice?.replace("INR", "") || 0);
//       });
//     });

//     const pricingTable = [
//       ["Base Price", `INR${totalBase.toFixed(2)}`],
//       ["Taxes & Fees", `INR${totalTaxes.toFixed(2)}`],
//       ["Total Amount", `INR${totalAmount.toFixed(2)}`]
//     ];

//     autoTable(doc, {
//       startY: currentY,
//       head: [["Description", "Amount"]],
//       body: pricingTable,
//       theme: "grid",
//       styles: { fontSize: 8, cellPadding: 2, textColor: [15, 23, 42] },
//       headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255], fontSize: 8 },
//       margin: { left: margin + 10, right: margin + 10 },
//       tableWidth: pageWidth - 4 * margin,
//     });
//     currentY = doc.lastAutoTable.finalY + 10;

//     if (optionalServices.length > 0) {
//       doc.setFillColor(241, 245, 249);
//       doc.roundedRect(margin, currentY, pageWidth - 2 * margin, optionalServices.length * 20 + 30, 5, 5, 'F');
//       doc.setFillColor(221, 214, 254);
//       doc.circle(margin + 10, currentY + 15, 10, 'F');
//       doc.setFontSize(14);
//       doc.setTextColor(15, 23, 42);
//       doc.text("Additional Services", margin + 30, currentY + 18);
//       currentY += 25;

//       const servicesTable = optionalServices.map(service => [
//         service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A",
//         service?.TotalPrice || "N/A"
//       ]);
//       servicesTable.push(["Total Services", optionalServiceTotal?.TotalPrice || "N/A"]);

//       autoTable(doc, {
//         startY: currentY,
//         head: [["Service", "Price"]],
//         body: servicesTable,
//         theme: "grid",
//         styles: { fontSize: 7, cellPadding: 2, textColor: [15, 23, 42] },
//         headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 7 },
//         margin: { left: margin + 10, right: margin + 10 },
//         tableWidth: pageWidth - 4 * margin,
//       });
//     }

//     doc.save(`pnr_confirmation_${gdspnr || "unknown"}.pdf`);
//   };

//   const handlePrintTicket = () => {
//     window.print()
//   }

//   const handleShareItinerary = async (travelers, segments, locatorCode) => {
//     const passengersText = travelers.map(traveler => {
//       return `Passenger: ${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}\nContact: ${traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"}\nEmail: ${traveler?.["common_v52_0:Email"]?.EmailID || "N/A"}`
//     }).join("\n\n");

//     const itineraryText = segments
//       .map(
//         segment =>
//           `Flight: ${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"} (${segment?.Origin || "N/A"} → ${segment?.Destination || "N/A"})\nDeparture: ${
//             segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A"
//           }\nArrival: ${
//             segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A"
//           }\nSeat: ${getSeatForSegment(segment?.Key, recordData[locatorCode]?.freeSeats, recordData[locatorCode]?.optionalServices)}`
//       )
//       .join("\n\n")

//     const corporateInfoText = `Corporate Staff: ${bookingContext?.cooperateInfo?.name || "N/A"}\nCorporate Email: ${bookingContext?.cooperateInfo?.email || "N/A"}\nProduction: ${bookingContext?.productionInfo?.productionName || "N/A"}\nProject: ${bookingContext?.project?.name || "N/A"}`

//     const shareText = `PNR Confirmation\nPNR: ${locatorCode || "N/A"}\n${corporateInfoText}\n${passengersText}\n${itineraryText}\nTotal Price: N/A`

//     if (navigator.share) {
//       try {
//         await navigator.share({
//           title: "PNR Confirmation",
//           text: shareText
//         })
//       } catch (error) {
//         console.error("Error sharing itinerary:", error)
//       }
//     } else {
//       navigator.clipboard.writeText(shareText)
//       setSuccessMessage("PNR details copied to clipboard!")
//       setTimeout(() => setSuccessMessage(""), 3000)
//     }
//   }

//   const handleAirCancelTicketingReq = async (locatorCode) => {
//     if (recordData[locatorCode]?.isCancelled) return
//     setRecordData(prev => ({
//       ...prev,
//       [locatorCode]: { ...prev[locatorCode], isCancelling: true }
//     }))

//     try {
//       const requestData = {
//         universalLocatorCode: locatorCode,
//         traceId: traceId
//       }
//       console.log("Request data ",requestData)
//       const response = await AirCancelTicketingReq(requestData)
//       setRecordData(prev => ({
//         ...prev,
//         [locatorCode]: { ...prev[locatorCode], isCancelled: true, isCancelling: false }
//       }))
//       setSuccessMessage(`PNR ${locatorCode} cancelled successfully!`)
//       setTimeout(() => setSuccessMessage(""), 3000)
//     } catch (error) {
//       console.error("Error cancelling PNR:", error)
//       const isAlreadyCancelled =
//         error?.response?.status === 400 &&
//         error?.response?.data?.error?.includes(`Universal Record ${locatorCode} has already been cancelled`)
//       if (isAlreadyCancelled) {
//         setRecordData(prev => ({
//           ...prev,
//           [locatorCode]: { ...prev[locatorCode], isCancelled: true, isCancelling: false }
//         }))
//         setSuccessMessage(`PNR ${locatorCode} was already cancelled.`)
//       } else {
//         setSuccessMessage(`Failed to cancel PNR ${locatorCode}. Please try again.`)
//       }
//       setTimeout(() => setSuccessMessage(""), 3000)
//     }
//   }

//   const getAirlineLogo = (carrier) => {
//     return `https://pics.avs.io/al_square/120/120/${carrier}.png`
//   }

//   const handleAirTicketing = async (locatorCode) => {
//     setIsGenerating(prev => ({ ...prev, [locatorCode]: true }))

//     try {
//       const requestData = {
//         locatorCode: locatorCode,
//         traceId: traceId
//       }

//       console.log("Air ticketing request:", requestData)

//       const response = await AirTicketingReq(requestData)
//       console.log("Air ticketing response:", response)

//       const airEtrs = response?.data?.AirTicketingRsp?.["air:ETR"]
//       const etrs = Array.isArray(airEtrs) ? airEtrs : airEtrs ? [airEtrs] : []

//       if (etrs.length === 0) {
//         console.warn("No ETRs found in response for locator:", locatorCode)
//         setSuccessMessage(`No tickets found for PNR ${locatorCode}.`)
//         setTimeout(() => setSuccessMessage(""), 3000)
//         return
//       }

//       const allTickets = []

//       for (const etr of etrs) {
//         const tickets = Array.isArray(etr?.["air:Ticket"])
//           ? etr["air:Ticket"]
//           : etr?.["air:Ticket"]
//             ? [etr["air:Ticket"]]
//             : []

//         if (tickets.length === 0) {
//           console.warn("No tickets found in ETR:", etr)
//           continue
//         }

//         for (const ticket of tickets) {
//           if (ticket?.TicketNumber) {
//             allTickets.push(ticket.TicketNumber)
//           } else {
//             console.warn("Invalid ticket structure or missing TicketNumber:", ticket)
//           }
//         }
//       }

//       if (allTickets.length > 0) {
//         setTickets(prev => ({ ...prev, [locatorCode]: allTickets }))
//         setSuccessMessage(`Air ticketing completed for PNR ${locatorCode}! Ticket numbers: ${allTickets.join(", ")}`)
//       } else {
//         setSuccessMessage(`No valid tickets found for PNR ${locatorCode}.`)
//       }
//       setTimeout(() => setSuccessMessage(""), 3000)
//     } catch (error) {
//       console.error("Error in air ticketing:", error)
//       setSuccessMessage(`Air ticketing failed for PNR ${locatorCode}: ${error.message || "Unknown error"}`)
//       setTimeout(() => setSuccessMessage(""), 3000)
//     } finally {
//       setIsGenerating(prev => ({ ...prev, [locatorCode]: false }))
//     }
//   }

//   const handleMarkupChange = (locatorCode, category, value) => {
//     const cleanValue = value.replace(/[^0-9.]/g, '')
//     const parts = cleanValue.split('.')
//     const formattedValue = parts.length > 1 ? `${parts[0]}.${parts.slice(1).join('')}` : cleanValue
//     const numValue = Number.parseFloat(formattedValue) || 0
    
//     setMarkupData(prev => ({
//       ...prev,
//       [locatorCode]: {
//         ...prev[locatorCode],
//         [category]: numValue
//       }
//     }))
//   }

//   const handleSaveMarkup = async (locatorCode) => {
//     setIsLoading(true)
//     try {
//       const data = recordData[locatorCode]
//       const bookingTravelers = data.bookingTravelers
//       const optionalServices = data.optionalServices
//       const airReservations = data.airReservations
//       let allAssigned = true

//       bookingTravelers.forEach(traveler => {
//         const pricingInfo = airReservations.reduce((found, res) => {
//           const pricingInfos = Array.isArray(res["air:AirPricingInfo"]) ? res["air:AirPricingInfo"] : [res["air:AirPricingInfo"]];
//           return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === traveler.TravelerType)
//         }, null)

//         console.log(pricingInfo);
//         console.log(pricingInfo?.Key)
//         const category = `flight_${pricingInfo?.Key}`
//         console.log(category)
//         const base = parseFloat(pricingInfo?.TotalPrice.replace("INR", "") || 0)
//         const sell = markupData[locatorCode]?.[category] ?? base
//         if (sell < base) {
//           allAssigned = false
//           setError(`Sell price for ${traveler["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler["common_v52_0:BookingTravelerName"]?.Last || ""} must be at least ₹${base.toLocaleString()}`)
//         }
//       })

//       optionalServices.forEach(service => {
//         const category = `optional_${service.Key}`
//         const base = parseFloat(service.TotalPrice.replace("INR", "") || 0)
//         const sell = markupData[locatorCode]?.[category] ?? base
//         if (sell < base) {
//           allAssigned = false
//           setError(`Sell price for ${service["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "Additional Service"} must be at least ₹${base.toLocaleString()}`)
//         }
//       })

//       if (!allAssigned) {
//         setTimeout(() => setError(""), 5000)
//         return
//       }
//       console.log(markupData[locatorCode])
//       console.log("Saving markup data:", markupData[locatorCode])

//       const flightKeys = [];
//       const optionalKeys = [];

//       for (const key of Object.keys(markupData[locatorCode])) {
//         if (key.startsWith("flight_")) {
//           flightKeys.push(key);
//         } else if (key.startsWith("optional_")) {
//           optionalKeys.push(key);
//         }
//       }

//       console.log("Flight keys (raw):", flightKeys);
//       console.log("Optional service keys (raw):", optionalKeys);

//       const flightData = flightKeys.map(flightKey => ({
//         id: flightKey.split("flight_")[1],
//         value: markupData[locatorCode][flightKey],
//       }));

//       const optionalData = optionalKeys.map(optionalKey => ({
//         id: optionalKey.split("optional_")[1],
//         value: markupData[locatorCode][optionalKey],
//       }));

//       console.log("Flight Data:", flightData);
//       console.log("Optional Service Data:", optionalData);
//       const respCreateReservation = JSON.parse(sessionStorage.getItem("respCreateReservation") || "{}")
//       console.log("Booking respCreateReservation:", respCreateReservation)

//       const requestData = {
//         flights: flightData,
//         optionals: optionalData,
//         bookingContext,
//         respCreateReservation
//       };

//       console.log("Request Data of the Save MarkUp request", requestData);
//       const responseSellPrice = await saveCorporateSellPrice(requestData);
//       console.log("Saved responseSellPrice Response ", responseSellPrice);

//       setSuccessMessage("Markup saved successfully!")
//       setIsMarkupSaved(prev => ({ ...prev, [locatorCode]: true }))
//       setTimeout(() => setSuccessMessage(""), 3000)
//     } catch (err) {
//       setError("Failed to save markup")
//       setTimeout(() => setError(""), 5000)
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   const formatPrice = (price) => {
//     if (typeof price === "string") {
//       return Number.parseFloat(price.replace(/[^\d.]/g, "") || 0).toLocaleString()
//     }
//     return Number.parseFloat(price || 0).toLocaleString()
//   }

//   const handleImageChange = (locatorCode, e) => {
//     const file = e.target.files[0]
//     if (file) {
//       setImageFiles(prev => ({ ...prev, [locatorCode]: file }))
//     }
//   }

//   // const handleUploadImage = async (locatorCode) => {
//   //   const file = imageFiles[locatorCode]
//   //   if (!file) {
//   //     setError("No image selected")
//   //     setTimeout(() => setError(""), 3000)
//   //     return
//   //   }

//   //   setIsUploading(prev => ({ ...prev, [locatorCode]: true }))

//   //   try {
//   //     const formData = new FormData()
//   //     const imageName = `${locatorCode}_${file.name}`
//   //     formData.append('image', file, imageName)
//   //     const uploadPath = '/public/images/uploads/'
//   //     const simulatedResponse = { success: true, path: `${uploadPath}${imageName}` }

//   //     if (simulatedResponse.success) {
//   //       setUploadedImages(prev => ({ ...prev, [locatorCode]: simulatedResponse.path }))
//   //       setSuccessMessage(`Image uploaded successfully! Path: ${simulatedResponse.path}`)
//   //       setTimeout(() => setSuccessMessage(""), 3000)
//   //     } else {
//   //       throw new Error("Upload failed")
//   //     }
//   //   } catch (err) {
//   //     console.error("Error uploading image:", err)
//   //     setError("Failed to upload image")
//   //     setTimeout(() => setError(""), 3000)
//   //   } finally {
//   //     setIsUploading(prev => ({ ...prev, [locatorCode]: false }))
//   //   }
//   // }

//   const handleUploadImage = async (locatorCode) => {
//     const file = imageFiles[locatorCode];
//     if (!file) {
//       console.warn(`No image file found for ${locatorCode}`);
//       setError("No image selected");
//       setTimeout(() => setError(""), 3000);
//       return;
//     }

//     setIsUploading(prev => ({ ...prev, [locatorCode]: true }));

//     try {
//       console.log(`Uploading image for ${locatorCode}:`, file.name);
//       const formData = new FormData();
//       formData.append('image', file, `${locatorCode}_${file.name}`);

//       const res = await fetch('http://192.168.1.6:3000/api/upload', {
//         method: 'POST',
//         body: formData
//       });

//       // if (!res.ok) {
//       //   throw new Error(`Upload failed with status ${res.status}`);
//       // }

//       const data = await res.json();
//       console.log(`Uploaded path for ${locatorCode}:`, data.path);

//       if (data.success && data.path) {
//         setUploadedImages(prev => ({ ...prev, [locatorCode]: data.path }));
//         setSuccessMessage(`Image uploaded successfully for PNR ${locatorCode}!`);
//         setTimeout(() => setSuccessMessage(""), 3000);
//       } else {
//         throw new Error("Invalid response from server");
//       }
//     } catch (err) {
//       console.error(`Error uploading image for ${locatorCode}:`, err);
//       setError(`Failed to upload image for PNR ${locatorCode}: ${err.message}`);
//       setTimeout(() => setError(""), 3000);
//     } finally {
//       setIsUploading(prev => ({ ...prev, [locatorCode]: false }));
//     }
//   }

//   const MarkupInput = ({ label, category, baseAmount, icon: Icon, locatorCode }) => {
//     const [inputError, setInputError] = useState("")
    
//     const handleInputChange = (e) => {
//       const value = e.target.value
//       const numValue = Number.parseFloat(value.replace(/[^0-9.]/g, "")) || 0
      
//       if (numValue < baseAmount) {
//         setInputError(`Sell price must be at least ₹${baseAmount.toLocaleString()}`)
//       } else {
//         setInputError("")
//       }
      
//       handleMarkupChange(locatorCode, category, value)
//     }

//     return (
//       <div className="bg-white rounded-lg p-4 border border-gray-200">
//         <div className="flex items-center justify-between mb-3">
//           <div className="flex items-center">
//             <Icon className="w-5 h-5 text-blue-600 mr-2" />
//             <span className="font-medium text-gray-800">{label}</span>
//           </div>
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
//           <div>
//             <label className="block text-xs font-medium text-gray-700 mb-1">Purchase Price</label>
//             <div className="px-3 py-2 bg-blue-50 border border-blue-200 rounded-md text-sm font-medium text-blue-700">
//               ₹{baseAmount.toLocaleString()}
//             </div>
//           </div>

//           <div>
//             <label className="block text-xs font-medium text-gray-700 mb-1">Sell Price</label>
//             <div className="relative">
//               <input
//                 type="number"
//                 min={baseAmount}
//                 step="0.01"
//                 value={markupData[locatorCode]?.[category] ?? ''}
//                 placeholder={baseAmount.toLocaleString()}
//                 onChange={handleInputChange}
//                 disabled={isMarkupSaved[locatorCode]}
//                 className={`w-full px-3 py-2 border ${inputError ? 'border-red-500' : 'border-gray-300'} rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${isMarkupSaved[locatorCode] ? 'bg-gray-100 cursor-not-allowed' : ''}`}
//               />
//               {inputError && (
//                 <div className="absolute -bottom-6 text-xs text-red-500">{inputError}</div>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 pt-16 print:bg-white">
//       {successMessage && (
//         <div className="fixed top-4 right-4 bg-emerald-500 text-white px-6 py-3 rounded-xl shadow-lg animate-fade-in z-50 flex items-center gap-2">
//           <CheckCircle2 className="w-5 h-5" />
//           {successMessage}
//         </div>
//       )}
//       {error && (
//         <div className="fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-xl shadow-lg animate-fade-in z-50 flex items-center gap-2">
//           <AlertTriangle className="w-5 h-5" />
//           {error}
//         </div>
//       )}

//       <div className="container mx-auto px-4 py-8">
//         <div className="max-w-6xl mx-auto">
//           <div className="text-center mb-12">
//             <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-100 rounded-full mb-6">
//               <CheckCircle2 className="w-12 h-12 text-emerald-600" />
//             </div>
//             <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">Booking Confirmed!</h1>
//             <p className="text-xl text-slate-600 max-w-2xl mx-auto">
//               Your flight reservation has been successfully processed.
//               {universalRecords.reduce((acc, record) => acc + (recordData[record?.LocatorCode]?.bookingTravelers?.length || 0), 0)} traveler(s) confirmed.
//             </p>
//           </div>

//           {universalRecords.map((record, recordIndex) => {
//             const locatorCode = record?.LocatorCode
//             const data = recordData[locatorCode] || {}
//             const { airReservations = [], bookingTravelers = [], airlinepnr = "N/A", formOfPayment = null, optionalServices = [], optionalServiceTotal = null, isCancelled = false, isCancelling = false } = data
//             const gdspnr = record?.["universal:ProviderReservationInfo"]?.LocatorCode || "N/A"
//             const segments = airReservations.reduce((acc, reservation) => {
//               const reservationSegments = Array.isArray(reservation?.["air:AirSegment"])
//                 ? reservation["air:AirSegment"]
//                 : reservation?.["air:AirSegment"]
//                   ? [reservation["air:AirSegment"]]
//                   : []
//               return [...acc, ...reservationSegments]
//             }, [])
//             const airReservationLocatorCode = airReservations[0]?.LocatorCode || ''

//             return (
//               <div
//                 key={recordIndex}
//                 className="bg-white rounded-3xl shadow-xl mb-8 overflow-hidden border border-slate-200 print:shadow-none print:border-none print:mb-4"
//               >
//                 <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white">
//                   <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
//                     <div className="flex items-center gap-4">
//                       <img src={urbaneLogo || "/placeholder.svg"} alt="Urbane Logo" className="h-12 w-auto" />
//                       <div>
//                         <h2 className="text-2xl font-bold">Flight Confirmation</h2>
//                         <p className="text-blue-100">Booking Reference</p>
//                       </div>
//                     </div>
//                     <div className="text-right">
//                       <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
//                         <p className="text-sm text-blue-100 mb-1">GDS PNR</p>
//                         <p className="text-xl font-bold">{gdspnr}</p>
//                         <p className="text-sm text-blue-100 mb-1 mt-2">Airline PNR</p>
//                         <p className="text-lg font-semibold">{airlinepnr}</p>
//                       </div>
//                     </div>
//                   </div>
//                 </div>

//                 <div className="p-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
//                   <div className="flex items-center gap-3 mb-6">
//                     <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
//                       <Building className="w-5 h-5 text-blue-600" />
//                     </div>
//                     <h3 className="text-2xl font-bold text-slate-800">Corporate & Project Information</h3>
//                   </div>
//                   <div className="grid md:grid-cols-2 gap-6">
//                     <div className="space-y-4">
//                       <div className="flex items-center gap-3">
//                         <User className="w-5 h-5 text-slate-500" />
//                         <div>
//                           <p className="text-sm text-slate-500">Corporate Staff</p>
//                           <p className="font-semibold text-slate-800">{bookingContext?.staffInfo?.name || "N/A"}</p>
//                         </div>
//                       </div>
//                       <div className="flex items-center gap-3">
//                         <Mail className="w-5 h-5 text-slate-500" />
//                         <div>
//                           <p className="text-sm text-slate-500">Corporate Email</p>
//                           <p className="font-semibold text-slate-800">{bookingContext?.staffInfo?.email || "N/A"}</p>
//                         </div>
//                       </div>
//                     </div>
//                     <div className="space-y-4">
//                       <div className="flex items-center gap-3">
//                         <Building className="w-5 h-5 text-slate-500" />
//                         <div>
//                           <p className="text-sm text-slate-500">Production</p>
//                           <p className="font-semibold text-slate-800">{bookingContext?.productionInfo?.productionName || "N/A"}</p>
//                         </div>
//                       </div>
//                       <div className="flex items-center gap-3">
//                         <Briefcase className="w-5 h-5 text-slate-500" />
//                         <div>
//                           <p className="text-sm text-slate-500">Project</p>
//                           <p className="font-semibold text-slate-800">{bookingContext?.project?.name || "N/A"}</p>
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 </div>

//                 {tickets[locatorCode]?.length > 0 && (
//                   <div className="bg-gradient-to-r from-blue-300 to-indigo-400 text-white px-8 py-2">
//                     <div className="flex flex-col justify-between items-end">
//                       <div className="flex items-center">
//                         <div>
//                           <h2 className="text-2xl font-bold">Ticket Number</h2>
//                           {tickets[locatorCode].map((ticket, index) => (
//                             <p key={index} className="text-blue-100">
//                               {ticket}
//                             </p>
//                           ))}
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 )}

//                 <div className="p-8 space-y-8">
//                   <div className="space-y-6">
//                     {bookingTravelers.map((traveler, travelerIndex) => {
//                       const travelerType = traveler?.TravelerType || "ADT"
//                       const pricingInfo = airReservations.reduce((found, reservation) => {
//                         const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
//                           ? reservation["air:AirPricingInfo"]
//                           : reservation?.["air:AirPricingInfo"]
//                             ? [reservation["air:AirPricingInfo"]]
//                             : []
//                         return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === travelerType)
//                       }, null)
//                       const basePrice = parseFloat(pricingInfo?.BasePrice?.replace("INR", "") || 0)
//                       const taxes = parseFloat(pricingInfo?.Taxes?.replace("INR", "") || 0)
//                       const totalPrice = parseFloat(pricingInfo?.TotalPrice?.replace("INR", "") || 0)
//                       const flightCategory = `flight_${pricingInfo.Key}`
//                       const flightSell = markupData[locatorCode]?.[flightCategory] ?? 0

//                       return (
//                         <div key={travelerIndex} className="bg-slate-50 rounded-2xl p-6">
//                           <div className="flex items-center gap-3 mb-6">
//                             <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
//                               <User className="w-5 h-5 text-blue-600" />
//                             </div>
//                             <h3 className="text-2xl font-bold text-slate-800">Passenger Information</h3>
//                           </div>

//                           <div className="grid md:grid-cols-2 gap-6">
//                             <div className="space-y-4">
//                               <div className="flex items-center gap-3">
//                                 <User className="w-5 h-5 text-slate-500" />
//                                 <div>
//                                   <p className="text-sm text-slate-500">Full Name</p>
//                                   <p className="font-semibold text-slate-800">
//                                     {traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""}{" "}
//                                     {traveler?.["common_v52_0:BookingTravelerName"]?.First || ""}{" "}
//                                     {traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}
//                                   </p>
//                                 </div>
//                               </div>

//                               <div className="flex items-center gap-3">
//                                 <Phone className="w-5 h-5 text-slate-500" />
//                                 <div>
//                                   <p className="text-sm text-slate-500">Contact Number</p>
//                                   <p className="font-semibold text-slate-800">
//                                     {traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"}
//                                   </p>
//                                 </div>
//                               </div>
//                             </div>

//                             <div className="space-y-4">
//                               <div className="flex items-center gap-3">
//                                 <Mail className="w-5 h-5 text-slate-500" />
//                                 <div>
//                                   <p className="text-sm text-slate-500">Email Address</p>
//                                   <p className="font-semibold text-slate-800">
//                                     {traveler?.["common_v52_0:Email"]?.EmailID || "N/A"}
//                                   </p>
//                                 </div>
//                               </div>

//                               <div className="flex items-center gap-3">
//                                 <CreditCard className="w-5 h-5 text-slate-500" />
//                                 <div>
//                                   <p className="text-sm text-slate-500">Passenger Type</p>
//                                   <p className="font-semibold text-slate-800">{traveler?.TravelerType || "N/A"}</p>
//                                 </div>
//                               </div>
//                             </div>
//                           </div>

//                           <div className="mt-8 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-6 border border-emerald-200">
//                             <div className="flex items-center gap-3 mb-6">
//                               <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
//                                 <CreditCard className="w-5 h-5 text-emerald-600" />
//                               </div>
//                               <h3 className="text-2xl font-bold text-slate-800">Pricing Details</h3>
//                             </div>
//                             <div className="grid md:grid-cols-4 gap-6">
//                               <div className="bg-white rounded-xl p-4 border border-emerald-200">
//                                 <p className="text-sm text-slate-500 mb-1">Base Price</p>
//                                 <p className="text-xl font-bold text-slate-800">
//                                   INR{basePrice.toFixed(2)}
//                                 </p>
//                               </div>
//                               <div className="bg-white rounded-xl p-4 border border-emerald-200">
//                                 <p className="text-sm text-slate-500 mb-1">Taxes & Fees</p>
//                                 <p className="text-xl font-bold text-slate-800">
//                                   INR{taxes.toFixed(2)}
//                                 </p>
//                               </div>
//                               <div className="bg-white rounded-xl p-4 border border-emerald-200">
//                                 <p className="text-sm text-slate-500 mb-1">Total Purchase</p>
//                                 <p className="text-2xl font-bold text-emerald-600">
//                                   INR{totalPrice.toFixed(2)}
//                                 </p>
//                               </div>
//                               <div className="bg-white rounded-xl p-4 border border-emerald-200">
//                                 <p className="text-sm text-slate-500 mb-1">Total Sell</p>
//                                 <p className="text-2xl font-bold text-emerald-600">
//                                   INR{flightSell.toFixed(2)}
//                                 </p>
//                               </div>
//                             </div>
//                           </div>
//                         </div>
//                       );
//                     })}
//                   </div>

//                   <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6 border border-purple-100">
//                     <div className="flex items-center gap-3 mb-6">
//                       <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
//                         <Plus className="w-5 h-5 text-purple-600" />
//                       </div>
//                       <h3 className="text-2xl font-bold text-slate-800">Add Charges</h3>
//                     </div>

//                     <div className="space-y-4">
//                       {bookingTravelers.map((traveler, travelerIndex) => {
//                         const travelerType = traveler?.TravelerType || "ADT"
//                         const pricingInfo = airReservations.reduce((found, reservation) => {
//                           const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
//                             ? reservation["air:AirPricingInfo"]
//                             : reservation?.["air:AirPricingInfo"]
//                               ? [reservation["air:AirPricingInfo"]]
//                               : []
//                           return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === travelerType)
//                         }, null)
//                         const baseAmount = parseFloat(pricingInfo?.TotalPrice?.replace("INR", "") || 0)
//                         const category = `flight_${pricingInfo.Key}`
//                         const label = `Flight Price for ${traveler["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler["common_v52_0:BookingTravelerName"]?.Last || ""}`

//                         return (
//                           <MarkupInput
//                             key={category}
//                             label={label}
//                             category={category}
//                             baseAmount={baseAmount}
//                             icon={Plane}
//                             locatorCode={locatorCode}
//                           />
//                         )
//                       })}

//                       {optionalServices.map((service, idx) => {
//                         const baseAmount = parseFloat(service.TotalPrice?.replace("INR", "") || 0)
//                         const label = service["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "Additional Service"
//                         const category = `optional_${service.Key || idx}`

//                         return (
//                           <MarkupInput
//                             key={category}
//                             label={label}
//                             category={category}
//                             baseAmount={baseAmount}
//                             icon={Gift}
//                             locatorCode={locatorCode}
//                           />
//                         )
//                       })}
//                     </div>

//                     <button
//                       onClick={() => handleSaveMarkup(locatorCode)}
//                       disabled={isLoading || isMarkupSaved[locatorCode]}
//                       className="w-full mt-4 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-medium py-3 rounded-lg transition duration-300 flex items-center justify-center"
//                     >
//                       <Save className="w-4 h-4 mr-2" />
//                       {isLoading ? "Saving..." : "Save Settings"}
//                     </button>

//                     {isMarkupSaved[locatorCode] && (
//                       <div className="mt-4 bg-white rounded-xl p-6 border border-purple-200">
//                         <div className="flex items-center gap-3 mb-4">
//                           <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
//                             <Award className="w-4 h-4 text-purple-600" />
//                           </div>
//                           <h4 className="text-lg font-semibold text-slate-800">Upload Supporting Document</h4>
//                         </div>
//                         <div className="flex flex-col md:flex-row gap-4">
//                           <input
//                             type="file"
//                             accept="image/*"
//                             onChange={(e) => handleImageChange(locatorCode, e)}
//                             disabled={uploadedImages[locatorCode]}
//                             className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
//                           />
//                           <button
//                             onClick={() => handleUploadImage(locatorCode)}
//                             disabled={isUploading[locatorCode] || !imageFiles[locatorCode] || uploadedImages[locatorCode]}
//                             className={`px-6 py-2 text-white rounded-md transition ${
//                               isUploading[locatorCode] || !imageFiles[locatorCode] || uploadedImages[locatorCode]
//                                 ? 'bg-gray-400 cursor-not-allowed'
//                                 : 'bg-purple-600 hover:bg-purple-700'
//                             }`}
//                           >
//                             {isUploading[locatorCode] ? 'Uploading...' : 'Upload Image'}
//                           </button>
//                         </div>
//                         {uploadedImages[locatorCode] && (
//                           <div className="mt-4">
//                             <p className="text-sm text-green-600 mb-2">
//                               Image uploaded to: {uploadedImages[locatorCode]}
//                             </p>
//                             <img
//                               src={uploadedImages[locatorCode]}
//                               alt="Uploaded Document"
//                               className="max-w-full h-auto rounded-md border border-gray-200"
//                               onError={(e) => {
//                                 e.target.src = "/placeholder.svg?height=200&width=200&text=Image+Not+Found"
//                               }}
//                             />
//                           </div>
//                         )}
//                       </div>
//                     )}
//                   </div>

//                   <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-xl p-4 border-2 border-orange-200">
//                     <div className="space-y-2">
//                       <div className="flex justify-between items-center">
//                         <div className="text-lg font-semibold text-gray-700">Subtotal (Purchase)</div>
//                         <div className="text-xl font-semibold text-gray-800">
//                           ₹
//                           {formatPrice(
//                             bookingTravelers.reduce((travelerSum, traveler) => {
//                               const travelerType = traveler?.TravelerType || "ADT";
//                               const pricingTotal = airReservations.reduce((resSum, reservation) => {
//                                 const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
//                                   ? reservation["air:AirPricingInfo"]
//                                   : reservation?.["air:AirPricingInfo"]
//                                   ? [reservation["air:AirPricingInfo"]]
//                                   : [];
//                                 return (
//                                   resSum +
//                                   pricingInfos.reduce(
//                                     (pSum, pInfo) =>
//                                       pSum + parseFloat(pInfo?.TotalPrice?.replace("INR", "") || 0),
//                                     0
//                                   )
//                                 );
//                               }, 0);
//                               const optionalTotal = optionalServices.reduce(
//                                 (optSum, service) =>
//                                   optSum + parseFloat(service?.TotalPrice?.replace("INR", "") || 0),
//                                 0
//                               );
//                               return travelerSum + pricingTotal + optionalTotal;
//                             }, 0)
//                           )}
//                         </div>
//                       </div>

//                       <div className="border-t border-orange-200 pt-2">
//                         <div className="flex justify-between items-center">
//                           <div className="font-bold text-xl text-gray-800">Final Total (Sell)</div>
//                           <div className="text-3xl font-bold text-orange-600">₹{formatPrice(bookingTravelers.reduce((sum, traveler) => {
//                             const travelerType = traveler?.TravelerType || "ADT"
//                             const pricingInfo = airReservations.reduce((found, reservation) => {
//                               const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
//                                 ? reservation["air:AirPricingInfo"]
//                                 : reservation?.["air:AirPricingInfo"]
//                                   ? [reservation["air:AirPricingInfo"]]
//                                   : []
//                               return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === travelerType)
//                             }, null)
//                             const base = parseFloat(pricingInfo?.TotalPrice?.replace("INR", "") || 0)
//                             const category = `flight_${pricingInfo.Key}`
//                             const sell = markupData[locatorCode]?.[category] ?? base
//                             return sum + sell
//                           }, 0) + optionalServices.reduce((sum, service) => {
//                             const category = `optional_${service.Key || optionalServices.indexOf(service)}`
//                             const sell = markupData[locatorCode]?.[category] ?? parseFloat(service.TotalPrice?.replace("INR", "") || 0)
//                             return sum + sell
//                           }, 0))}</div>
//                         </div>
//                       </div>
//                     </div>                                
//                   </div>                           

//                   <div>
//                     <div className="flex items-center gap-3 mb-6">
//                       <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
//                         <Plane className="w-5 h-5 text-indigo-600" />
//                       </div>
//                       <h3 className="text-2xl font-bold text-slate-800">Flight Itinerary</h3>
//                     </div>

//                     <div className="space-y-4">
//                       {segments.map((segment, segIndex) => (
//                         <div
//                           key={segIndex}
//                           className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100"
//                         >
//                           <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
//                             <div className="flex items-center gap-4">
//                               <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border-2 border-blue-200 overflow-hidden">
//                                 <img
//                                   src={
//                                     getAirlineLogo(segment?.Carrier) ||
//                                     "/placeholder.svg?height=40&width=40&text=" + (segment?.Carrier || "AL")
//                                   }
//                                   alt={`${segment?.Carrier}`}
//                                   className="object-contain"
//                                   onError={(e) => {
//                                     e.target.src =
//                                       "/placeholder.svg?height=40&width=40&text=" + (segment?.Carrier || "AL")
//                                   }}
//                                 />
//                               </div>
//                               <div>
//                                 <p className="text-lg font-bold text-slate-800">
//                                   {segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"}
//                                 </p>
//                                 <p className="text-slate-600">
//                                   {segment?.Origin || "N/A"} → {segment?.Destination || "N/A"}
//                                 </p>
//                               </div>
//                             </div>

//                             <div className="bg-white rounded-lg px-4 py-2 border border-blue-200">
//                               <p className="text-sm text-slate-500">Seat</p>
//                               <p className="font-semibold text-slate-800">
//                                 {getSeatForSegment(segment?.Key, data.freeSeats, data.optionalServices)}
//                               </p>
//                             </div>
//                           </div>
//                         </div>
//                       ))}
//                     </div>
//                   </div>

//                   <div>
//                     <div className="flex items-center gap-3 mb-6">
//                       <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
//                         <Clock className="w-5 h-5 text-emerald-600" />
//                       </div>
//                       <h3 className="text-2xl font-bold text-slate-800">Flight Schedule</h3>
//                     </div>

//                     <div className="overflow-x-auto">
//                       <table className="w-full bg-white rounded-xl border border-slate-200">
//                         <thead className="bg-slate-50">
//                           <tr>
//                             <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Flight</th>
//                             <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Departure</th>
//                             <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Arrival</th>
//                             <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Duration</th>
//                             <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Class</th>
//                           </tr>
//                         </thead>
//                         <tbody className="divide-y divide-slate-200">
//                           {segments.map((segment, segIndex) => (
//                             <tr key={segIndex} className="hover:bg-slate-50">
//                               <td className="px-6 py-4">
//                                 <div className="font-semibold text-slate-800">
//                                   {segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"}
//                                 </div>
//                               </td>
//                               <td className="px-6 py-4 text-slate-600">
//                                 {segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A"}
//                               </td>
//                               <td className="px-6 py-4 text-slate-600">
//                                 {segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A"}
//                               </td>
//                               <td className="px-6 py-4 text-slate-600">{segment?.TravelTime || "N/A"} min</td>
//                               <td className="px-6 py-4">
//                                 <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
//                                   {segment?.CabinClass || "N/A"}
//                                 </span>
//                               </td>
//                             </tr>
//                           ))}
//                         </tbody>
//                       </table>
//                     </div>
//                   </div>

//                   {optionalServices.length > 0 && (
//                     <div>
//                       <div className="flex items-center gap-3 mb-6">
//                         <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
//                           <CreditCard className="w-5 h-5 text-purple-600" />
//                         </div>
//                         <h3 className="text-2xl font-bold text-slate-800">Additional Services</h3>
//                       </div>

//                       <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
//                         <table className="w-full">
//                           <thead className="bg-slate-50">
//                             <tr>
//                               <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Service</th>
//                               <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">Purchase Price</th>
//                               <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">Sell Price</th>
//                             </tr>
//                           </thead>
//                           <tbody className="divide-y divide-slate-200">
//                             {optionalServices.map((service, idx) => {
//                               const base = parseFloat(service.TotalPrice?.replace("INR", "") || 0)
//                               const category = `optional_${service.Key || idx}`
//                               const sell = markupData[locatorCode]?.[category] ?? base
//                               return (
//                                 <tr key={idx} className="hover:bg-slate-50">
//                                   <td className="px-6 py-4 text-slate-800">
//                                     {service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A"}
//                                   </td>
//                                   <td className="px-6 py-4 text-right font-semibold text-slate-800">
//                                     {service?.TotalPrice || "N/A"}
//                                   </td>
//                                   <td className="px-6 py-4 text-right font-semibold text-slate-800">
//                                     INR{sell.toFixed(2)}
//                                   </td>
//                                 </tr>
//                               )
//                             })}
//                             <tr className="bg-slate-50 font-semibold">
//                               <td className="px-6 py-4 text-slate-800">Total Services</td>
//                               <td className="px-6 py-4 text-right text-slate-800">
//                                 {optionalServiceTotal?.TotalPrice || "N/A"}
//                               </td>
//                               <td className="px-6 py-4 text-right text-slate-800">
//                                 INR{optionalServices.reduce((sum, service) => {
//                                   const category = `optional_${service.Key || optionalServices.indexOf(service)}`
//                                   const sell = markupData[locatorCode]?.[category] ?? parseFloat(service.TotalPrice?.replace("INR", "") || 0)
//                                   return sum + sell
//                                 }, 0).toFixed(2)}
//                               </td>
//                             </tr>
//                           </tbody>
//                         </table>
//                       </div>
//                     </div>
//                   )}
//                 </div>

//                 <div className="bg-slate-50 p-6 print:hidden">
//                   <div className="flex flex-wrap gap-4 justify-center">
//                     <button
//                       onClick={() => generateFlightInvoicePDF(recordData, locatorCode, bookingTravelers, segments, gdspnr, airlinepnr, airReservations, optionalServices, optionalServiceTotal)}
//                       disabled={!uploadedImages[locatorCode]}
//                       className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"}`}
//                     >
//                       <Download className="w-5 h-5" />
//                       Download PDF
//                     </button>

//                     <button
//                       onClick={handlePrintTicket}
//                       disabled={!uploadedImages[locatorCode]}
//                       className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-slate-600 hover:bg-slate-700"}`}
//                     >
//                       <Printer className="w-5 h-5" />
//                       Print Ticket
//                     </button>

//                     <button
//                       onClick={() => handleShareItinerary(bookingTravelers, segments, locatorCode)}
//                       disabled={!uploadedImages[locatorCode]}
//                       className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-emerald-600 hover:bg-emerald-700"}`}
//                     >
//                       <Share2 className="w-5 h-5" />
//                       Share Details
//                     </button>

//                     <button
//                       onClick={() => handleAirTicketing(locatorCode)}
//                       disabled={isGenerating[locatorCode] || !uploadedImages[locatorCode]}
//                       className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
//                         isGenerating[locatorCode] || !uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-purple-600 hover:bg-purple-700"
//                       }`}
//                     >
//                       {isGenerating[locatorCode] ? (
//                         <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
//                       ) : (
//                         <Plane className="w-5 h-5" />
//                       )}
//                       {isGenerating[locatorCode] ? "Generating..." : "Generate Ticket"}
//                     </button>

//                     <div className="relative group">
//                       <button
//                         onClick={() => handleAirCancelTicketingReq(locatorCode)}
//                         disabled={isCancelled || isCancelling || !uploadedImages[locatorCode]}
//                         className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
//                           isCancelled || isCancelling || !uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-red-600 hover:bg-red-700"
//                         }`}
//                       >
//                         {isCancelling ? (
//                           <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
//                         ) : (
//                           <XCircle className="w-5 h-5" />
//                         )}
//                         {isCancelling ? "Cancelling..." : "Cancel Booking"}
//                       </button>

//                       {isCancelled && (
//                         <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 hidden group-hover:block">
//                           <div className="bg-slate-800 text-white text-sm px-3 py-2 rounded-lg whitespace-nowrap">
//                             Booking already cancelled
//                             <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-800"></div>
//                           </div>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             )
//           })}
//           <div className="text-center mt-12 print:hidden">
//             <Link
//               to="/"
//               className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold text-lg transition-colors duration-200 group"
//             >
//               <MapPin className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
//               Return to Homepage
//             </Link>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }

// export default TicketingSuccess
// "use client"

// import { useLocation, Link } from "react-router-dom"
// import {
//   CheckCircle2,
//   Download,
//   Printer,
//   Share2,
//   XCircle,
//   Plane,
//   Clock,
//   MapPin,
//   User,
//   Mail,
//   Phone,
//   CreditCard,
//   Users,
//   Star,
//   Percent,
//   Armchair,
//   Gift,
//   Save,
//   CheckCircle,
//   Shield,
//   AlertTriangle,
//   Info,
//   Calendar,
//   Plus,
//   Award,
//   Building,
//   Briefcase
// } from "lucide-react"
// import { useState, useEffect } from "react"
// import jsPDF from "jspdf"
// import autoTable from "jspdf-autotable"
// import urbaneLogo from "../assets/logo.png"
// import { AirCancelTicketingReq, AirTicketingReq, saveCorporateSellPrice } from "../api/api"

// const TicketingSuccess = () => {
//   const location = useLocation()
//   const { supplierLocatorCode, traceId } = location.state || {}
//   const [universalRecords, setUniversalRecords] = useState([])
//   const [recordData, setRecordData] = useState({})
//   const [successMessage, setSuccessMessage] = useState("")
//   const [isGenerating, setIsGenerating] = useState({})
//   const [tickets, setTickets] = useState({})
//   const [markupData, setMarkupData] = useState({})
//   const [isMarkupSaved, setIsMarkupSaved] = useState({})
//   const [error, setError] = useState("")
//   const [isLoading, setIsLoading] = useState(false)
//   const [bookingContext, setBookingContext] = useState({})

//   const calculateMarkup = (baseAmount, sellPrice) => {
//     return sellPrice - baseAmount
//   }

//   useEffect(() => {
//     const context = JSON.parse(sessionStorage.getItem("bookingContext") || "{}")

//     console.log("Booking Context:", context)
//     setBookingContext(context)
//   }, [])

//   useEffect(() => {
//     const storedValue = sessionStorage.getItem("ticketResponse")

//     if (!storedValue) {
//       console.error("ticketResponse not found in sessionStorage")
//       setSuccessMessage("No booking data found. Please try again.")
//       return
//     }

//     try {
//       const response = JSON.parse(storedValue)
//       console.log("Parsed response:", response)

//       // Normalize response to always be an array
//       const responseArray = Array.isArray(response) ? response : [response]
      
//       // Extract UniversalRecords from each response
//       const universalRecords = responseArray
//         .map(res => res?.["UniversalRecordRetrieveRsp"]?.["universal:UniversalRecord"])
//         .filter(Boolean)
      
//       // Normalize UniversalRecords to always be an array
//       const universalRecordArray = universalRecords.flatMap(record => 
//         Array.isArray(record) ? record : [record]
//       )

//       if (universalRecordArray.length === 0) {
//         console.error("No UniversalRecord found in response")
//         setSuccessMessage("No booking data available.")
//         return
//       }

//       setUniversalRecords(universalRecordArray)

//       // Process each UniversalRecord
//       const newRecordData = {}
//       universalRecordArray.forEach(record => {
//         const locatorCode = record?.LocatorCode
//         const gdslocatorCode = record?.["universal:ProviderReservationInfo"]?.LocatorCode || "N/A"
        
//         // Normalize AirReservation
//         const airReservations = Array.isArray(record?.["air:AirReservation"])
//           ? record["air:AirReservation"]
//           : record?.["air:AirReservation"]
//             ? [record["air:AirReservation"]]
//             : []

//         // Normalize BookingTraveler
//         const travelers = Array.isArray(record?.["common_v52_0:BookingTraveler"])
//           ? record["common_v52_0:BookingTraveler"]
//           : record?.["common_v52_0:BookingTraveler"]
//             ? [record["common_v52_0:BookingTraveler"]]
//             : []

//         // Normalize AirSeatAssignment
//         const freeSeats = Array.isArray(record?.["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"])
//           ? record["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"]
//           : record?.["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"]
//             ? [record["common_v52_0:BookingTraveler"]["common_v52_0:AirSeatAssignment"]]
//             : []

//         // Process Optional Services
//         const optionalServices = airReservations.flatMap(reservation => {
//           const services = reservation?.["air:OptionalServices"]?.["air:OptionalService"]
//           const total = reservation?.["air:OptionalServices"]?.["air:OptionalServicesTotal"]
//           return { services: Array.isArray(services) ? services : services ? [services] : [], total }
//         })
//         newRecordData[locatorCode] = {
//           locatorCode: locatorCode,
//           gdspnr: gdslocatorCode,
//           airlinepnr: airReservations[0]?.["common_v52_0:SupplierLocator"]?.SupplierLocatorCode || "N/A",
//           airReservations,
//           bookingTravelers: travelers,
//           formOfPayment: record?.["common_v52_0:FormOfPayment"] || null,
//           freeSeats,
//           optionalServices: optionalServices.map(os => os.services).flat(),
//           optionalServiceTotal: optionalServices.find(os => os.total)?.total || null,
//           isCancelled: record?.Status === "Cancelled",
//           isCancelling: false
//         }
//       })
//       setRecordData(newRecordData)
//     } catch (error) {
//       console.error("Error parsing ticketResponse:", error)
//       setSuccessMessage("Failed to load booking data. Please try again.")
//     }
//   }, [])

//   const getSeatForSegment = (segmentKey, freeSeats, optionalServices) => {
//     const seatService = optionalServices.find(
//       service =>
//         service.Type === "PreReservedSeatAssignment" &&
//         service?.["common_v52_0:ServiceData"]?.AirSegmentRef === segmentKey
//     )

//     const free = Array.isArray(freeSeats) ? freeSeats : freeSeats ? [freeSeats] : []
//     const freeSeat = free.find(seat => seat.SegmentRef === segmentKey)

//     return seatService?.["common_v52_0:ServiceData"]?.Data || freeSeat?.Seat || "Preferred Seats"
//   }

//   const generateFlightInvoicePDF = (recordData, locatorCode, travelers, segments, gdspnr, airlinepnr, airReservations, optionalServices, optionalServiceTotal) => {
//     const doc = new jsPDF();
//     const pageWidth = doc.internal.pageSize.getWidth();
//     const pageHeight = doc.internal.pageSize.getHeight();
//     const margin = 10;
//     let currentY = margin;

//     // Header Section: Logo, Title, and PNRs
//     doc.setFillColor(37, 99, 235); // bg-blue-600
//     doc.rect(0, 0, pageWidth, 50, 'F');
//     doc.addImage(urbaneLogo, "PNG", margin, currentY, 40, 20);
//     doc.setFontSize(24);
//     doc.setTextColor(255, 255, 255);
//     doc.text("Urbane", margin + 50, currentY + 15);
//     doc.setFontSize(12);
//     doc.text(`Invoice #${gdspnr || "N/A"}`, pageWidth - margin - 10, currentY + 15, { align: "right" });
//     doc.setFontSize(16);
//     doc.text("Flight Confirmation", margin, currentY + 35);
//     currentY += 50;

//     // Corporate and Project Information Section
//     doc.setFillColor(241, 245, 249); // bg-slate-50
//     doc.roundedRect(margin, currentY, pageWidth - 2 * margin, 80, 5, 5, 'F');
//     doc.setFillColor(191, 219, 254); // bg-blue-100
//     doc.circle(margin + 10, currentY + 15, 10, 'F');
//     doc.setFontSize(14);
//     doc.setTextColor(15, 23, 42); // text-slate-800
//     doc.text("Corporate & Project Information", margin + 30, currentY + 18);
//     currentY += 25;

//     const corporateTable = [
//       [
//         bookingContext?.cooperateInfo?.name || "N/A",
//         bookingContext?.cooperateInfo?.email || "N/A",
//         bookingContext?.productionInfo?.productionName || "N/A",
//         bookingContext?.project?.name || "N/A"
//       ]
//     ];

//     autoTable(doc, {
//       startY: currentY,
//       head: [["Corporate Staff", "Email", "Production", "Project"]],
//       body: corporateTable,
//       theme: "grid",
//       styles: { fontSize: 8, cellPadding: 2, textColor: [15, 23, 42] },
//       headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 8 },
//       margin: { left: margin + 10, right: margin + 10 },
//       tableWidth: pageWidth - 4 * margin,
//     });
//     currentY = doc.lastAutoTable.finalY + 10;

//     // Booking Reference (GDS PNR and Airline PNR)
//     doc.setFillColor(255, 255, 255, 0.1); // bg-white/10
//     doc.roundedRect(pageWidth - 80 - margin, currentY, 80, 40, 5, 5, 'F');
//     doc.setFontSize(10);
//     doc.setTextColor(147, 197, 253); // text-blue-100
//     doc.text("GDS PNR", pageWidth - 70 - margin, currentY + 10);
//     doc.setFontSize(12);
//     doc.setTextColor(255, 255, 255);
//     doc.text(gdspnr || "N/A", pageWidth - 70 - margin, currentY + 18);
//     doc.setFontSize(10);
//     doc.setTextColor(147, 197, 253);
//     doc.text("Airline PNR", pageWidth - 70 - margin, currentY + 28);
//     doc.setFontSize(11);
//     doc.setTextColor(255, 255, 255);
//     doc.text(airlinepnr || "N/A", pageWidth - 70 - margin, currentY + 36);
//     currentY += 50;

//     // Passenger Information Section
//     doc.setFillColor(241, 245, 249); // bg-slate-50
//     doc.roundedRect(margin, currentY, pageWidth - 2 * margin, 80, 5, 5, 'F');
//     doc.setFillColor(191, 219, 254); // bg-blue-100
//     doc.circle(margin + 10, currentY + 15, 10, 'F');
//     doc.setFontSize(14);
//     doc.setTextColor(15, 23, 42); // text-slate-800
//     doc.text("Passenger Information", margin + 30, currentY + 18);
//     currentY += 25;

//     const travelerTable = travelers.map(traveler => [
//       `${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}`,
//       traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A",
//       traveler?.["common_v52_0:Email"]?.EmailID || "N/A",
//       traveler?.TravelerType || "N/A"
//     ]);

//     autoTable(doc, {
//       startY: currentY,
//       head: [["Full Name", "Contact Number", "Email Address", "Passenger Type"]],
//       body: travelerTable,
//       theme: "grid",
//       styles: { fontSize: 8, cellPadding: 2, textColor: [15, 23, 42] },
//       headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 8 },
//       margin: { left: margin + 10, right: margin + 10 },
//       tableWidth: pageWidth - 4 * margin,
//     });
//     currentY = doc.lastAutoTable.finalY + 10;

//     // Flight Itinerary Section
//     doc.setFillColor(219, 234, 254); // bg-blue-50
//     doc.roundedRect(margin, currentY, pageWidth - 2 * margin, segments.length * 40 + 20, 5, 5, 'F');
//     doc.setFillColor(224, 231, 255); // bg-indigo-100
//     doc.circle(margin + 10, currentY + 15, 10, 'F');
//     doc.setFontSize(14);
//     doc.setTextColor(15, 23, 42);
//     doc.text("Flight Itinerary", margin + 30, currentY + 18);
//     currentY += 25;

//     const itineraryTable = segments.map(segment => [
//       `${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"} (${segment?.Origin || "N/A"} → ${segment?.Destination || "N/A"})`,
//       getSeatForSegment(segment?.Key, recordData[locatorCode]?.freeSeats, recordData[locatorCode]?.optionalServices),
//     ]);

//     autoTable(doc, {
//       startY: currentY,
//       head: [["Flight", "Seat"]],
//       body: itineraryTable,
//       theme: "grid",
//       styles: { fontSize: 8, cellPadding: 2, textColor: [15, 23, 42] },
//       headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 8 },
//       margin: { left: margin + 10, right: margin + 10 },
//       tableWidth: pageWidth - 4 * margin,
//     });
//     currentY = doc.lastAutoTable.finalY + 10;

//     // Flight Schedule Section
//     doc.setFillColor(241, 245, 249); // bg-white
//     doc.roundedRect(margin, currentY, pageWidth - 2 * margin, segments.length * 20 + 30, 5, 5, 'F');
//     doc.setFillColor(167, 243, 208); // bg-emerald-100
//     doc.circle(margin + 10, currentY + 15, 10, 'F');
//     doc.setFontSize(14);
//     doc.setTextColor(15, 23, 42);
//     doc.text("Flight Schedule", margin + 30, currentY + 18);
//     currentY += 25;

//     const scheduleTable = segments.map(segment => [
//       `${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"}`,
//       segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A",
//       segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A",
//       `${segment?.TravelTime || "N/A"} min`,
//       segment?.CabinClass || "N/A",
//     ]);

//     autoTable(doc, {
//       startY: currentY,
//       head: [["Flight", "Departure", "Arrival", "Duration", "Class"]],
//       body: scheduleTable,
//       theme: "grid",
//       styles: { fontSize: 7, cellPadding: 2, textColor: [15, 23, 42] },
//       headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 7 },
//       margin: { left: margin + 10, right: margin + 10 },
//       tableWidth: pageWidth - 4 * margin,
//     });
//     currentY = doc.lastAutoTable.finalY + 10;

//     // Pricing Details Section
//     doc.setFillColor(204, 251, 241); // bg-emerald-50
//     doc.roundedRect(margin, currentY, pageWidth - 2 * margin, 60, 5, 5, 'F');
//     doc.setFillColor(167, 243, 208); // bg-emerald-100
//     doc.circle(margin + 10, currentY + 15, 10, 'F');
//     doc.setFontSize(14);
//     doc.setTextColor(15, 23, 42);
//     doc.text("Pricing Details", margin + 30, currentY + 18);
//     currentY += 25;

//     let totalBase = 0;
//     let totalTaxes = 0;
//     let totalAmount = 0;
//     airReservations.forEach(reservation => {
//       const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"]) ? reservation["air:AirPricingInfo"] : [reservation["air:AirPricingInfo"]];
//       pricingInfos.forEach(pricing => {
//         totalBase += parseFloat(pricing?.BasePrice?.replace("INR", "") || 0);
//         totalTaxes += parseFloat(pricing?.Taxes?.replace("INR", "") || 0);
//         totalAmount += parseFloat(pricing?.TotalPrice?.replace("INR", "") || 0);
//       });
//     });

//     const pricingTable = [
//       ["Base Price", `INR${totalBase.toFixed(2)}`],
//       ["Taxes & Fees", `INR${totalTaxes.toFixed(2)}`],
//       ["Total Amount", `INR${totalAmount.toFixed(2)}`]
//     ];

//     autoTable(doc, {
//       startY: currentY,
//       head: [["Description", "Amount"]],
//       body: pricingTable,
//       theme: "grid",
//       styles: { fontSize: 8, cellPadding: 2, textColor: [15, 23, 42] },
//       headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255], fontSize: 8 },
//       margin: { left: margin + 10, right: margin + 10 },
//       tableWidth: pageWidth - 4 * margin,
//     });
//     currentY = doc.lastAutoTable.finalY + 10;

//     // Additional Services Section (Conditional)
//     if (optionalServices.length > 0) {
//       doc.setFillColor(241, 245, 249); // bg-white
//       doc.roundedRect(margin, currentY, pageWidth - 2 * margin, optionalServices.length * 20 + 30, 5, 5, 'F');
//       doc.setFillColor(221, 214, 254); // bg-purple-100
//       doc.circle(margin + 10, currentY + 15, 10, 'F');
//       doc.setFontSize(14);
//       doc.setTextColor(15, 23, 42);
//       doc.text("Additional Services", margin + 30, currentY + 18);
//       currentY += 25;

//       const servicesTable = optionalServices.map(service => [
//         service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A",
//         service?.TotalPrice || "N/A"
//       ]);
//       servicesTable.push(["Total Services", optionalServiceTotal?.TotalPrice || "N/A"]);

//       autoTable(doc, {
//         startY: currentY,
//         head: [["Service", "Price"]],
//         body: servicesTable,
//         theme: "grid",
//         styles: { fontSize: 7, cellPadding: 2, textColor: [15, 23, 42] },
//         headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 7 },
//         margin: { left: margin + 10, right: margin + 10 },
//         tableWidth: pageWidth - 4 * margin,
//       });
//     }

//     // Save the PDF
//     doc.save(`pnr_confirmation_${locatorCode || "unknown"}.pdf`);
//   };

//   const handlePrintTicket = () => {
//     window.print()
//   }

//   const handleShareItinerary = async (travelers, segments, locatorCode) => {
//     const passengersText = travelers.map(traveler => {
//       return `Passenger: ${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}\nContact: ${traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"}\nEmail: ${traveler?.["common_v52_0:Email"]?.EmailID || "N/A"}`
//     }).join("\n\n");

//     const itineraryText = segments
//       .map(
//         segment =>
//           `Flight: ${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"} (${segment?.Origin || "N/A"} → ${segment?.Destination || "N/A"})\nDeparture: ${
//             segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A"
//           }\nArrival: ${
//             segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A"
//           }\nSeat: ${getSeatForSegment(segment?.Key, recordData[locatorCode]?.freeSeats, recordData[locatorCode]?.optionalServices)}`
//       )
//       .join("\n\n")

//     const corporateInfoText = `Corporate Staff: ${bookingContext?.cooperateInfo?.name || "N/A"}\nCorporate Email: ${bookingContext?.cooperateInfo?.email || "N/A"}\nProduction: ${bookingContext?.productionInfo?.productionName || "N/A"}\nProject: ${bookingContext?.project?.name || "N/A"}`

//     const shareText = `PNR Confirmation\nPNR: ${locatorCode || "N/A"}\n${corporateInfoText}\n${passengersText}\n${itineraryText}\nTotal Price: N/A`

//     if (navigator.share) {
//       try {
//         await navigator.share({
//           title: "PNR Confirmation",
//           text: shareText
//         })
//       } catch (error) {
//         console.error("Error sharing itinerary:", error)
//       }
//     } else {
//       navigator.clipboard.writeText(shareText)
//       setSuccessMessage("PNR details copied to clipboard!")
//       setTimeout(() => setSuccessMessage(""), 3000)
//     }
//   }

//   const handleAirCancelTicketingReq = async (locatorCode) => {
//     if (recordData[locatorCode]?.isCancelled) return
//     setRecordData(prev => ({
//       ...prev,
//       [locatorCode]: { ...prev[locatorCode], isCancelling: true }
//     }))

//     try {
//       const requestData = {
//         universalLocatorCode: locatorCode,
//         traceId: traceId
//       }
      
//       console.log("Request data ",requestData)
//       const response = await AirCancelTicketingReq(requestData)
//       setRecordData(prev => ({
//         ...prev,
//         [locatorCode]: { ...prev[locatorCode], isCancelled: true, isCancelling: false }
//       }))
//       setSuccessMessage(`PNR ${locatorCode} cancelled successfully!`)
//       setTimeout(() => setSuccessMessage(""), 3000)
//     } catch (error) {
//       console.error("Error cancelling PNR:", error)
//       const isAlreadyCancelled =
//         error?.response?.status === 400 &&
//         error?.response?.data?.error?.includes(`Universal Record ${locatorCode} has already been cancelled`)
//       if (isAlreadyCancelled) {
//         setRecordData(prev => ({
//           ...prev,
//           [locatorCode]: { ...prev[locatorCode], isCancelled: true, isCancelling: false }
//         }))
//         setSuccessMessage(`PNR ${locatorCode} was already cancelled.`)
//       } else {
//         setSuccessMessage(`Failed to cancel PNR ${locatorCode}. Please try again.`)
//       }
//       setTimeout(() => setSuccessMessage(""), 3000)
//     }
//   }

//   const getAirlineLogo = (carrier) => {
//     return `https://pics.avs.io/al_square/120/120/${carrier}.png`
//   }

//   const handleAirTicketing = async (locatorCode) => {
//     setIsGenerating(prev => ({ ...prev, [locatorCode]: true }))

//     try {
//       const requestData = {
//         locatorCode: locatorCode,
//         traceId: traceId
//       }

//       console.log("Air ticketing request:", requestData)

//       const response = await AirTicketingReq(requestData)
//       console.log("Air ticketing response:", response)

//       const airEtrs = response?.data?.AirTicketingRsp?.["air:ETR"]
//       const etrs = Array.isArray(airEtrs) ? airEtrs : airEtrs ? [airEtrs] : []

//       if (etrs.length === 0) {
//         console.warn("No ETRs found in response for locator:", locatorCode)
//         setSuccessMessage(`No tickets found for PNR ${locatorCode}.`)
//         setTimeout(() => setSuccessMessage(""), 3000)
//         return
//       }

//       const allTickets = []

//       for (const etr of etrs) {
//         const tickets = Array.isArray(etr?.["air:Ticket"])
//           ? etr["air:Ticket"]
//           : etr?.["air:Ticket"]
//             ? [etr["air:Ticket"]]
//             : []

//         if (tickets.length === 0) {
//           console.warn("No tickets found in ETR:", etr)
//           continue
//         }

//         for (const ticket of tickets) {
//           if (ticket?.TicketNumber) {
//             allTickets.push(ticket.TicketNumber)
//           } else {
//             console.warn("Invalid ticket structure or missing TicketNumber:", ticket)
//           }
//         }
//       }

//       if (allTickets.length > 0) {
//         setTickets(prev => ({ ...prev, [locatorCode]: allTickets }))
//         setSuccessMessage(`Air ticketing completed for PNR ${locatorCode}! Ticket numbers: ${allTickets.join(", ")}`)
//       } else {
//         setSuccessMessage(`No valid tickets found for PNR ${locatorCode}.`)
//       }
//       setTimeout(() => setSuccessMessage(""), 3000)
//     } catch (error) {
//       console.error("Error in air ticketing:", error)
//       setSuccessMessage(`Air ticketing failed for PNR ${locatorCode}: ${error.message || "Unknown error"}`)
//       setTimeout(() => setSuccessMessage(""), 3000)
//     } finally {
//       setIsGenerating(prev => ({ ...prev, [locatorCode]: false }))
//     }
//   }

//   const handleMarkupChange = (locatorCode, category, value) => {
//     // Remove non-numeric characters except decimal point
//     const cleanValue = value.replace(/[^0-9.]/g, '')
//     // Ensure only one decimal point
//     const parts = cleanValue.split('.')
//     const formattedValue = parts.length > 1 ? `${parts[0]}.${parts.slice(1).join('')}` : cleanValue
    
//     // Convert to number and validate
//     const numValue = Number.parseFloat(formattedValue) || 0
    
//     setMarkupData(prev => ({
//       ...prev,
//       [locatorCode]: {
//         ...prev[locatorCode] || {},
//         [category]: numValue
//       }
//     }))
//   }

//   const handleSaveMarkup = async (locatorCode) => {
//     setIsLoading(true)
//     try {
//       const data = recordData[locatorCode]
//       const bookingTravelers = data.bookingTravelers
//       const optionalServices = data.optionalServices
//       const airReservations = data.airReservations
//       let allAssigned = true

//       bookingTravelers.forEach(traveler => {
//         const pricingInfo = airReservations.reduce((found, res) => {
//           const pricingInfos = Array.isArray(res["air:AirPricingInfo"]) ? res["air:AirPricingInfo"] : [res["air:AirPricingInfo"]];
//           return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === traveler.TravelerType)
//         }, null)

//         console.log(pricingInfo);
//         console.log(pricingInfo?.Key)
//         const category = `flight_${pricingInfo?.Key}`
//         console.log(category)
//         const base = parseFloat(pricingInfo?.TotalPrice.replace("INR", "") || 0)
//         const sell = markupData[locatorCode]?.[category] ?? base
//         if (sell < base) {
//           allAssigned = false
//           setError(`Sell price for ${traveler["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler["common_v52_0:BookingTravelerName"]?.Last || ""} must be at least ₹${base.toLocaleString()}`)
//         }
//       })

//       optionalServices.forEach(service => {
//         const category = `optional_${service.Key}`
//         const base = parseFloat(service.TotalPrice.replace("INR", "") || 0)
//         const sell = markupData[locatorCode]?.[category] ?? base
//         if (sell < base) {
//           allAssigned = false
//           setError(`Sell price for ${service["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "Additional Service"} must be at least ₹${base.toLocaleString()}`)
//         }
//       })

//       if (!allAssigned) {
//         setTimeout(() => setError(""), 5000)
//         return
//       }
//       console.log(markupData[locatorCode])
//       console.log("Saving markup data:", markupData[locatorCode])

//       // Separate variables
//       const flightKeys = [];
//       const optionalKeys = [];

//       for (const key of Object.keys(markupData[locatorCode])) {
//         if (key.startsWith("flight_")) {
//           flightKeys.push(key);
//         } else if (key.startsWith("optional_")) {
//           optionalKeys.push(key);
//         }
//       }

//       console.log("Flight keys (raw):", flightKeys);
//       console.log("Optional service keys (raw):", optionalKeys);

//       // Extract IDs and keep values too
//       const flightData = flightKeys.map(flightKey => ({
//         id: flightKey.split("flight_")[1],
//         value: markupData[locatorCode][flightKey],
//       }));

//       const optionalData = optionalKeys.map(optionalKey => ({
//         id: optionalKey.split("optional_")[1],
//         value: markupData[locatorCode][optionalKey],
//       }));

//       console.log("Flight Data:", flightData);
//       console.log("Optional Service Data:", optionalData);
//       const respCreateReservation = JSON.parse(sessionStorage.getItem("respCreateReservation") || "{}")
//       console.log("Booking respCreateReservation:", respCreateReservation)

//       const requestData = {
//         flights: flightData,
//         optionals: optionalData,
//         bookingContext,
//         respCreateReservation
//       };

//       console.log("Request Data of the Save MarkUp request", requestData);
//       const responseSellPrice = await saveCorporateSellPrice(requestData);
//       console.log("Saved responseSellPrice Response ", responseSellPrice);

//       setSuccessMessage("Markup saved successfully!")
//       setIsMarkupSaved(prev => ({ ...prev, [locatorCode]: true }))
//       setTimeout(() => setSuccessMessage(""), 3000)
//     } catch (err) {
//       setError("Failed to save markup")
//       setTimeout(() => setError(""), 5000)
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   // Format price for display
//   const formatPrice = (price) => {
//     if (typeof price === "string") {
//       return Number.parseFloat(price.replace(/[^\d.]/g, "") || 0).toLocaleString()
//     }
//     return Number.parseFloat(price || 0).toLocaleString()
//   }

//   const MarkupInput = ({ label, category, baseAmount, icon: Icon, locatorCode }) => {
//     const [inputError, setInputError] = useState("")
    
//     const handleInputChange = (e) => {
//       const value = e.target.value
//       const numValue = Number.parseFloat(value.replace(/[^0-9.]/g, "")) || 0
      
//       if (numValue < baseAmount) {
//         setInputError(`Sell price must be at least ₹${baseAmount.toLocaleString()}`)
//       } else {
//         setInputError("")
//       }
      
//       handleMarkupChange(locatorCode, category, value)
//     }

//     return (
//       <div className="bg-white rounded-lg p-4 border border-gray-200">
//         <div className="flex items-center justify-between mb-3">
//           <div className="flex items-center">
//             <Icon className="w-5 h-5 text-blue-600 mr-2" />
//             <span className="font-medium text-gray-800">{label}</span>
//           </div>
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
//           <div>
//             <label className="block text-xs font-medium text-gray-700 mb-1">Purchase Price</label>
//             <div className="px-3 py-2 bg-blue-50 border border-blue-200 rounded-md text-sm font-medium text-blue-700">
//               ₹{baseAmount.toLocaleString()}
//             </div>
//           </div>

//           <div>
//             <label className="block text-xs font-medium text-gray-700 mb-1">Sell Price</label>
//             <div className="relative">
//               <input
//                 type="number"
//                 min={baseAmount}
//                 step="0.01"
//                 value={markupData[locatorCode]?.[category] ?? ''}
//                 placeholder={baseAmount.toLocaleString()}
//                 onChange={handleInputChange}
//                 className={`w-full px-3 py-2 border ${inputError ? 'border-red-500' : 'border-gray-300'} rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500`}
//               />
//               {inputError && (
//                 <div className="absolute -bottom-6 text-xs text-red-500">{inputError}</div>
//               )}
//             </div>
//           </div>

//           {/* <div>
//             <label className="block text-xs font-medium text-gray-700 mb-1">Urbane Charges</label>
//             <div className="px-3 py-2 bg-green-50 border border-green-200 rounded-md text-sm font-medium text-green-700">
//               ₹{calculateMarkup(baseAmount, markupData[locatorCode]?.[category] ?? baseAmount).toLocaleString()}
//             </div>
//           </div> */}
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 pt-16 print:bg-white">
//       {successMessage && (
//         <div className="fixed top-4 right-4 bg-emerald-500 text-white px-6 py-3 rounded-xl shadow-lg animate-fade-in z-50 flex items-center gap-2">
//           <CheckCircle2 className="w-5 h-5" />
//           {successMessage}
//         </div>
//       )}
//       {error && (
//         <div className="fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-xl shadow-lg animate-fade-in z-50 flex items-center gap-2">
//           <AlertTriangle className="w-5 h-5" />
//           {error}
//         </div>
//       )}

//       <div className="container mx-auto px-4 py-8">
//         <div className="max-w-6xl mx-auto">
//           <div className="text-center mb-12">
//             <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-100 rounded-full mb-6">
//               <CheckCircle2 className="w-12 h-12 text-emerald-600" />
//             </div>
//             <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">Booking Confirmed!</h1>
//             <p className="text-xl text-slate-600 max-w-2xl mx-auto">
//               Your flight reservation has been successfully processed.
//               {universalRecords.reduce((acc, record) => acc + (recordData[record?.LocatorCode]?.bookingTravelers?.length || 0), 0)} traveler(s) confirmed.
//             </p>
//           </div>

//           {universalRecords.map((record, recordIndex) => {
//             const locatorCode = record?.LocatorCode
//             const data = recordData[locatorCode] || {}
//             const { airReservations = [], bookingTravelers = [], airlinepnr = "N/A", formOfPayment = null, optionalServices = [], optionalServiceTotal = null, isCancelled = false, isCancelling = false } = data
//             const gdspnr = record?.["universal:ProviderReservationInfo"]?.LocatorCode || "N/A"
//             const segments = airReservations.reduce((acc, reservation) => {
//               const reservationSegments = Array.isArray(reservation?.["air:AirSegment"])
//                 ? reservation["air:AirSegment"]
//                 : reservation?.["air:AirSegment"]
//                   ? [reservation["air:AirSegment"]]
//                   : []
//               return [...acc, ...reservationSegments]
//             }, [])
//             const airReservationLocatorCode = airReservations[0]?.LocatorCode || ''

//             return (
//               <div
//                 key={recordIndex}
//                 className="bg-white rounded-3xl shadow-xl mb-8 overflow-hidden border border-slate-200 print:shadow-none print:border-none print:mb-4"
//               >
//                 <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white">
//                   <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
//                     <div className="flex items-center gap-4">
//                       <img src={urbaneLogo || "/placeholder.svg"} alt="Urbane Logo" className="h-12 w-auto" />
//                       <div>
//                         <h2 className="text-2xl font-bold">Flight Confirmation</h2>
//                         <p className="text-blue-100">Booking Reference</p>
//                       </div>
//                     </div>
//                     <div className="text-right">
//                       <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
//                         <p className="text-sm text-blue-100 mb-1">GDS PNR</p>
//                         <p className="text-xl font-bold">{gdspnr}</p>
//                         <p className="text-sm text-blue-100 mb-1 mt-2">Airline PNR</p>
//                         <p className="text-lg font-semibold">{airlinepnr}</p>
//                       </div>
//                     </div>
//                   </div>
//                 </div>

//                 <div className="p-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
//                   <div className="flex items-center gap-3 mb-6">
//                     <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
//                       <Building className="w-5 h-5 text-blue-600" />
//                     </div>
//                     <h3 className="text-2xl font-bold text-slate-800">Corporate & Project Information</h3>
//                   </div>
//                   <div className="grid md:grid-cols-2 gap-6">
//                     <div className="space-y-4">
//                       <div className="flex items-center gap-3">
//                         <User className="w-5 h-5 text-slate-500" />
//                         <div>
//                           <p className="text-sm text-slate-500">Corporate Staff</p>
//                           <p className="font-semibold text-slate-800">{bookingContext?.cooperateInfo?.name || "N/A"}</p>
//                         </div>
//                       </div>
//                       <div className="flex items-center gap-3">
//                         <Mail className="w-5 h-5 text-slate-500" />
//                         <div>
//                           <p className="text-sm text-slate-500">Corporate Email</p>
//                           <p className="font-semibold text-slate-800">{bookingContext?.cooperateInfo?.email || "N/A"}</p>
//                         </div>
//                       </div>
//                     </div>
//                     <div className="space-y-4">
//                       <div className="flex items-center gap-3">
//                         <Building className="w-5 h-5 text-slate-500" />
//                         <div>
//                           <p className="text-sm text-slate-500">Production</p>
//                           <p className="font-semibold text-slate-800">{bookingContext?.productionInfo?.productionName || "N/A"}</p>
//                         </div>
//                       </div>
//                       <div className="flex items-center gap-3">
//                         <Briefcase className="w-5 h-5 text-slate-500" />
//                         <div>
//                           <p className="text-sm text-slate-500">Project</p>
//                           <p className="font-semibold text-slate-800">{bookingContext?.project?.name || "N/A"}</p>
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 </div>

//                 {tickets[locatorCode]?.length > 0 && (
//                   <div className="bg-gradient-to-r from-blue-300 to-indigo-400 text-white px-8 py-2">
//                     <div className="flex flex-col justify-between items-end">
//                       <div className="flex items-center">
//                         <div>
//                           <h2 className="text-2xl font-bold">Ticket Number</h2>
//                           {tickets[locatorCode].map((ticket, index) => (
//                             <p key={index} className="text-blue-100">
//                               {ticket}
//                             </p>
//                           ))}
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 )}

//                 <div className="p-8 space-y-8">
//                   <div className="space-y-6">
//                     {bookingTravelers.map((traveler, travelerIndex) => {
//                       const travelerType = traveler?.TravelerType || "ADT"
//                       const pricingInfo = airReservations.reduce((found, reservation) => {
//                         const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
//                           ? reservation["air:AirPricingInfo"]
//                           : reservation?.["air:AirPricingInfo"]
//                             ? [reservation["air:AirPricingInfo"]]
//                             : []
//                         return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === travelerType)
//                       }, null)
//                       const basePrice = parseFloat(pricingInfo?.BasePrice?.replace("INR", "") || 0)
//                       const taxes = parseFloat(pricingInfo?.Taxes?.replace("INR", "") || 0)
//                       const totalPrice = parseFloat(pricingInfo?.TotalPrice?.replace("INR", "") || 0)
//                       const flightCategory = `flight_${pricingInfo.Key}`
//                       const flightSell = markupData[locatorCode]?.[flightCategory] ?? 0

//                       return (
//                         <div key={travelerIndex} className="bg-slate-50 rounded-2xl p-6">
//                           <div className="flex items-center gap-3 mb-6">
//                             <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
//                               <User className="w-5 h-5 text-blue-600" />
//                             </div>
//                             <h3 className="text-2xl font-bold text-slate-800">Passenger Information</h3>
//                           </div>

//                           <div className="grid md:grid-cols-2 gap-6">
//                             <div className="space-y-4">
//                               <div className="flex items-center gap-3">
//                                 <User className="w-5 h-5 text-slate-500" />
//                                 <div>
//                                   <p className="text-sm text-slate-500">Full Name</p>
//                                   <p className="font-semibold text-slate-800">
//                                     {traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""}{" "}
//                                     {traveler?.["common_v52_0:BookingTravelerName"]?.First || ""}{" "}
//                                     {traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}
//                                   </p>
//                                 </div>
//                               </div>

//                               <div className="flex items-center gap-3">
//                                 <Phone className="w-5 h-5 text-slate-500" />
//                                 <div>
//                                   <p className="text-sm text-slate-500">Contact Number</p>
//                                   <p className="font-semibold text-slate-800">
//                                     {traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"}
//                                   </p>
//                                 </div>
//                               </div>
//                             </div>

//                             <div className="space-y-4">
//                               <div className="flex items-center gap-3">
//                                 <Mail className="w-5 h-5 text-slate-500" />
//                                 <div>
//                                   <p className="text-sm text-slate-500">Email Address</p>
//                                   <p className="font-semibold text-slate-800">
//                                     {traveler?.["common_v52_0:Email"]?.EmailID || "N/A"}
//                                   </p>
//                                 </div>
//                               </div>

//                               <div className="flex items-center gap-3">
//                                 <CreditCard className="w-5 h-5 text-slate-500" />
//                                 <div>
//                                   <p className="text-sm text-slate-500">Passenger Type</p>
//                                   <p className="font-semibold text-slate-800">{traveler?.TravelerType || "N/A"}</p>
//                                 </div>
//                               </div>
//                             </div>
//                           </div>

//                           <div className="mt-8 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-6 border border-emerald-200">
//                             <div className="flex items-center gap-3 mb-6">
//                               <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
//                                 <CreditCard className="w-5 h-5 text-emerald-600" />
//                               </div>
//                               <h3 className="text-2xl font-bold text-slate-800">Pricing Details</h3>
//                             </div>
//                             <div className="grid md:grid-cols-4 gap-6">
//                               <div className="bg-white rounded-xl p-4 border border-emerald-200">
//                                 <p className="text-sm text-slate-500 mb-1">Base Price</p>
//                                 <p className="text-xl font-bold text-slate-800">
//                                   INR{basePrice.toFixed(2)}
//                                 </p>
//                               </div>
//                               <div className="bg-white rounded-xl p-4 border border-emerald-200">
//                                 <p className="text-sm text-slate-500 mb-1">Taxes & Fees</p>
//                                 <p className="text-xl font-bold text-slate-800">
//                                   INR{taxes.toFixed(2)}
//                                 </p>
//                               </div>
//                               <div className="bg-white rounded-xl p-4 border border-emerald-200">
//                                 <p className="text-sm text-slate-500 mb-1">Total Purchase</p>
//                                 <p className="text-2xl font-bold text-emerald-600">
//                                   INR{totalPrice.toFixed(2)}
//                                 </p>
//                               </div>
//                               <div className="bg-white rounded-xl p-4 border border-emerald-200">
//                                 <p className="text-sm text-slate-500 mb-1">Total Sell</p>
//                                 <p className="text-2xl font-bold text-emerald-600">
//                                   INR{flightSell.toFixed(2)}
//                                 </p>
//                               </div>
//                             </div>
//                           </div>
//                         </div>
//                       );
//                     })}
//                   </div>

//                   <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6 border border-purple-100">
//                     <h3 className="text-xl font-semibold text-gray-800 flex items-center mb-6">
//                       <div className="bg-purple-500 p-2 rounded-full mr-3">
//                         <Plus className="w-5 h-5 text-white" />
//                       </div>
//                       Add Charges
//                     </h3>

//                     <div className="space-y-4">
//                       {bookingTravelers.map((traveler, travelerIndex) => {
//                         const travelerType = traveler?.TravelerType || "ADT"
//                         const pricingInfo = airReservations.reduce((found, reservation) => {
//                           const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
//                             ? reservation["air:AirPricingInfo"]
//                             : reservation?.["air:AirPricingInfo"]
//                               ? [reservation["air:AirPricingInfo"]]
//                               : []
//                           return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === travelerType)
//                         }, null)
//                         const baseAmount = parseFloat(pricingInfo?.TotalPrice?.replace("INR", "") || 0)
//                         const category = `flight_${pricingInfo.Key}`
//                         const label = `Flight Price for ${traveler["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler["common_v52_0:BookingTravelerName"]?.Last || ""}`

//                         return (
//                           <MarkupInput
//                             key={category}
//                             label={label}
//                             category={category}
//                             baseAmount={baseAmount}
//                             icon={Plane}
//                             locatorCode={locatorCode}
//                           />
//                         )
//                       })}

//                       {optionalServices.map((service, idx) => {
//                         const baseAmount = parseFloat(service.TotalPrice?.replace("INR", "") || 0)
//                         const label = service["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "Additional Service"
//                         const category = `optional_${service.Key || idx}` // Use Key if available, else index

//                         return (
//                           <MarkupInput
//                             key={category}
//                             label={label}
//                             category={category}
//                             baseAmount={baseAmount}
//                             icon={Gift}
//                             locatorCode={locatorCode}
//                           />
//                         )
//                       })}
//                     </div>

//                     <button
//                       onClick={() => handleSaveMarkup(locatorCode)}
//                       disabled={isLoading}
//                       className="w-full mt-4 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-medium py-3 rounded-lg transition duration-300 flex items-center justify-center"
//                     >
//                       <Save className="w-4 h-4 mr-2" />
//                       {isLoading ? "Saving..." : "Save Settings"}
//                     </button>
//                   </div>

//                   {/* <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-xl p-4 border border-yellow-200">
//                     <h3 className="font-semibold text-amber-800 flex items-center mb-3">
//                       <Award className="w-5 h-5 text-amber-600 mr-2" />
//                       Price Breakdown
//                     </h3>

//                     <div className="space-y-2">
//                       {bookingTravelers.map((traveler, travelerIndex) => {
//                         const travelerType = traveler?.TravelerType || "ADT"
//                         const pricingInfo = airReservations.reduce((found, reservation) => {
//                           const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
//                             ? reservation["air:AirPricingInfo"]
//                             : reservation?.["air:AirPricingInfo"]
//                               ? [reservation["air:AirPricingInfo"]]
//                               : []
//                           return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === travelerType)
//                         }, null)
//                         const base = parseFloat(pricingInfo?.TotalPrice?.replace("INR", "") || 0)
//                         const category = `flight_${traveler.Key}`
//                         const sell = markupData[locatorCode]?.[category] ?? base
//                         const markupAmount = calculateMarkup(base, sell)
//                         const label = `Flight Markup for ${traveler["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler["common_v52_0:BookingTravelerName"]?.Last || ""}`

//                         if (markupAmount > 0) {
//                           return (
//                             <div key={travelerIndex} className="flex justify-between items-center text-sm">
//                               <span className="text-amber-700">{label}</span>
//                               <span className="font-semibold text-amber-800">₹{formatPrice(markupAmount)}</span>
//                             </div>
//                           )
//                         }
//                         return null
//                       })}

//                       {optionalServices.map((service, idx) => {
//                         const base = parseFloat(service.TotalPrice?.replace("INR", "") || 0)
//                         const label = service["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "Additional Service"
//                         const category = `optional_${service.Key || idx}`
//                         const sell = markupData[locatorCode]?.[category] ?? base
//                         const markupAmount = calculateMarkup(base, sell)

//                         if (markupAmount > 0) {
//                           return (
//                             <div key={idx} className="flex justify-between items-center text-sm">
//                               <span className="text-amber-700">{label} Markup</span>
//                               <span className="font-semibold text-amber-800">₹{formatPrice(markupAmount)}</span>
//                             </div>
//                           )
//                         }
//                         return null
//                       })}

//                       <div className="border-t border-amber-200 pt-2 mt-2">
//                         <div className="flex justify-between items-center">
//                           <span className="font-semibold text-amber-800">Total Markup</span>
//                           <span className="font-bold text-amber-900">₹{formatPrice(bookingTravelers.reduce((sum, traveler) => {
//                             const travelerType = traveler?.TravelerType || "ADT"
//                             const pricingInfo = airReservations.reduce((found, reservation) => {
//                               const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
//                                 ? reservation["air:AirPricingInfo"]
//                                 : reservation?.["air:AirPricingInfo"]
//                                   ? [reservation["air:AirPricingInfo"]]
//                                   : []
//                               return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === travelerType)
//                             }, null)
//                             const base = parseFloat(pricingInfo?.TotalPrice?.replace("INR", "") || 0)
//                             const category = `flight_${traveler.Key}`
//                             const sell = markupData[locatorCode]?.[category] ?? base
//                             return sum + calculateMarkup(base, sell)
//                           }, 0) + optionalServices.reduce((sum, service) => {
//                             const base = parseFloat(service.TotalPrice?.replace("INR", "") || 0)
//                             const category = `optional_${service.Key || optionalServices.indexOf(service)}`
//                             const sell = markupData[locatorCode]?.[category] ?? base
//                             return sum + calculateMarkup(base, sell)
//                           }, 0))}</span>
//                         </div>
//                       </div>
//                     </div>
//                   </div> */}

//                   <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-xl p-4 border-2 border-orange-200">
//                     <div className="space-y-2">
//                       <div className="flex justify-between items-center">
//                         <div className="text-lg font-semibold text-gray-700">Subtotal (Purchase)</div>
//                         <div className="text-xl font-semibold text-gray-800">₹{formatPrice(bookingTravelers.reduce((sum, traveler) => {
//                           const travelerType = traveler?.TravelerType || "ADT"
//                           const pricingInfo = airReservations.reduce((found, reservation) => {
//                             const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
//                               ? reservation["air:AirPricingInfo"]
//                               : reservation?.["air:AirPricingInfo"]
//                                 ? [reservation["air:AirPricingInfo"]]
//                                 : []
//                             return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === travelerType)
//                           }, null)
//                           return sum + parseFloat(pricingInfo?.TotalPrice?.replace("INR", "") || 0)
//                         }, 0) + optionalServices.reduce((sum, service) => sum + parseFloat(service.TotalPrice?.replace("INR", "") || 0), 0))}</div>
//                       </div>

//                       {/* <div className="flex justify-between items-center">
//                         <div className="text-lg font-semibold text-amber-700">Total Markup</div>
//                         <div className="text-xl font-semibold text-amber-800">₹{formatPrice(bookingTravelers.reduce((sum, traveler) => {
//                           const travelerType = traveler?.TravelerType || "ADT"
//                           const pricingInfo = airReservations.reduce((found, reservation) => {
//                             const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
//                               ? reservation["air:AirPricingInfo"]
//                               : reservation?.["air:AirPricingInfo"]
//                                 ? [reservation["air:AirPricingInfo"]]
//                                 : []
//                             return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === travelerType)
//                           }, null)
//                           const base = parseFloat(pricingInfo?.TotalPrice?.replace("INR", "") || 0)
//                           const category = `flight_${traveler.Key}`
//                           const sell = markupData[locatorCode]?.[category] ?? base
//                           return sum + calculateMarkup(base, sell)
//                         }, 0) + optionalServices.reduce((sum, service) => {
//                           const base = parseFloat(service.TotalPrice?.replace("INR", "") || 0)
//                           const category = `optional_${service.Key || optionalServices.indexOf(service)}`
//                           const sell = markupData[locatorCode]?.[category] ?? base
//                           return sum + calculateMarkup(base, sell)
//                         }, 0))}</div>
//                       </div> */}

//                       <div className="border-t border-orange-200 pt-2">
//                         <div className="flex justify-between items-center">
//                           <div className="font-bold text-xl text-gray-800">Final Total (Sell)</div>
//                           <div className="text-3xl font-bold text-orange-600">₹{formatPrice(bookingTravelers.reduce((sum, traveler) => {
//                             const travelerType = traveler?.TravelerType || "ADT"
//                             const pricingInfo = airReservations.reduce((found, reservation) => {
//                               const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
//                                 ? reservation["air:AirPricingInfo"]
//                                 : reservation?.["air:AirPricingInfo"]
//                                   ? [reservation["air:AirPricingInfo"]]
//                                   : []
//                               return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === travelerType)
//                             }, null)
//                             const base = parseFloat(pricingInfo?.TotalPrice?.replace("INR", "") || 0)
//                             const category = `flight_${pricingInfo.Key}`
//                             const sell = markupData[locatorCode]?.[category] ?? base
//                             return sum + sell
//                           }, 0) + optionalServices.reduce((sum, service) => {
//                             const category = `optional_${service.Key || optionalServices.indexOf(service)}`
//                             const sell = markupData[locatorCode]?.[category] ?? parseFloat(service.TotalPrice?.replace("INR", "") || 0)
//                             return sum + sell
//                           }, 0))}</div>
//                         </div>
//                       </div>
//                     </div>                                
//                   </div>                           

//                   <div>
//                     <div className="flex items-center gap-3 mb-6">
//                       <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
//                         <Plane className="w-5 h-5 text-indigo-600" />
//                       </div>
//                       <h3 className="text-2xl font-bold text-slate-800">Flight Itinerary</h3>
//                     </div>

//                     <div className="space-y-4">
//                       {segments.map((segment, segIndex) => (
//                         <div
//                           key={segIndex}
//                           className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100"
//                         >
//                           <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
//                             <div className="flex items-center gap-4">
//                               <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border-2 border-blue-200 overflow-hidden">
//                                 <img
//                                   src={
//                                     getAirlineLogo(segment?.Carrier) ||
//                                     "/placeholder.svg?height=40&width=40&text=" + (segment?.Carrier || "AL")
//                                   }
//                                   alt={`${segment?.Carrier}`}
//                                   className="object-contain"
//                                   onError={(e) => {
//                                     e.target.src =
//                                       "/placeholder.svg?height=40&width=40&text=" + (segment?.Carrier || "AL")
//                                   }}
//                                 />
//                               </div>
//                               <div>
//                                 <p className="text-lg font-bold text-slate-800">
//                                   {segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"}
//                                 </p>
//                                 <p className="text-slate-600">
//                                   {segment?.Origin || "N/A"} → {segment?.Destination || "N/A"}
//                                 </p>
//                               </div>
//                             </div>

//                             <div className="bg-white rounded-lg px-4 py-2 border border-blue-200">
//                               <p className="text-sm text-slate-500">Seat</p>
//                               <p className="font-semibold text-slate-800">
//                                 {getSeatForSegment(segment?.Key, data.freeSeats, data.optionalServices)}
//                               </p>
//                             </div>
//                           </div>
//                         </div>
//                       ))}
//                     </div>
//                   </div>

//                   <div>
//                     <div className="flex items-center gap-3 mb-6">
//                       <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
//                         <Clock className="w-5 h-5 text-emerald-600" />
//                       </div>
//                       <h3 className="text-2xl font-bold text-slate-800">Flight Schedule</h3>
//                     </div>

//                     <div className="overflow-x-auto">
//                       <table className="w-full bg-white rounded-xl border border-slate-200">
//                         <thead className="bg-slate-50">
//                           <tr>
//                             <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Flight</th>
//                             <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Departure</th>
//                             <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Arrival</th>
//                             <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Duration</th>
//                             <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Class</th>
//                           </tr>
//                         </thead>
//                         <tbody className="divide-y divide-slate-200">
//                           {segments.map((segment, segIndex) => (
//                             <tr key={segIndex} className="hover:bg-slate-50">
//                               <td className="px-6 py-4">
//                                 <div className="font-semibold text-slate-800">
//                                   {segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"}
//                                 </div>
//                               </td>
//                               <td className="px-6 py-4 text-slate-600">
//                                 {segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A"}
//                               </td>
//                               <td className="px-6 py-4 text-slate-600">
//                                 {segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A"}
//                               </td>
//                               <td className="px-6 py-4 text-slate-600">{segment?.TravelTime || "N/A"} min</td>
//                               <td className="px-6 py-4">
//                                 <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
//                                   {segment?.CabinClass || "N/A"}
//                                 </span>
//                               </td>
//                             </tr>
//                           ))}
//                         </tbody>
//                       </table>
//                     </div>
//                   </div>

//                   {optionalServices.length > 0 && (
//                     <div>
//                       <div className="flex items-center gap-3 mb-6">
//                         <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
//                           <CreditCard className="w-5 h-5 text-purple-600" />
//                         </div>
//                         <h3 className="text-2xl font-bold text-slate-800">Additional Services</h3>
//                       </div>

//                       <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
//                         <table className="w-full">
//                           <thead className="bg-slate-50">
//                             <tr>
//                               <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Service</th>
//                               <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">Purchase Price</th>
//                               <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">Sell Price</th>
//                             </tr>
//                           </thead>
//                           <tbody className="divide-y divide-slate-200">
//                             {optionalServices.map((service, idx) => {
//                               const base = parseFloat(service.TotalPrice?.replace("INR", "") || 0)
//                               const category = `optional_${service.Key || idx}`
//                               const sell = markupData[locatorCode]?.[category] ?? base
//                               return (
//                                 <tr key={idx} className="hover:bg-slate-50">
//                                   <td className="px-6 py-4 text-slate-800">
//                                     {service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A"}
//                                   </td>
//                                   <td className="px-6 py-4 text-right font-semibold text-slate-800">
//                                     {service?.TotalPrice || "N/A"}
//                                   </td>
//                                   <td className="px-6 py-4 text-right font-semibold text-slate-800">
//                                     INR{sell.toFixed(2)}
//                                   </td>
//                                 </tr>
//                               )
//                             })}
//                             <tr className="bg-slate-50 font-semibold">
//                               <td className="px-6 py-4 text-slate-800">Total Services</td>
//                               <td className="px-6 py-4 text-right text-slate-800">
//                                 {optionalServiceTotal?.TotalPrice || "N/A"}
//                               </td>
//                               <td className="px-6 py-4 text-right text-slate-800">
//                                 INR{optionalServices.reduce((sum, service) => {
//                                   const category = `optional_${service.Key || optionalServices.indexOf(service)}`
//                                   const sell = markupData[locatorCode]?.[category] ?? parseFloat(service.TotalPrice?.replace("INR", "") || 0)
//                                   return sum + sell
//                                 }, 0).toFixed(2)}
//                               </td>
//                             </tr>
//                           </tbody>
//                         </table>
//                       </div>
//                     </div>
//                   )}
//                 </div>

//                 <div className="bg-slate-50 p-6 print:hidden">
//                   <div className="flex flex-wrap gap-4 justify-center">
//                     <button
//                       onClick={() => generateFlightInvoicePDF(recordData, locatorCode, bookingTravelers, segments, gdspnr, airlinepnr, airReservations, optionalServices, optionalServiceTotal)}
//                       disabled={!isMarkupSaved[locatorCode]}
//                       className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!isMarkupSaved[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"}`}
//                     >
//                       <Download className="w-5 h-5" />
//                       Download PDF
//                     </button>

//                     <button
//                       onClick={handlePrintTicket}
//                       disabled={!isMarkupSaved[locatorCode]}
//                       className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!isMarkupSaved[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-slate-600 hover:bg-slate-700"}`}
//                     >
//                       <Printer className="w-5 h-5" />
//                       Print Ticket
//                     </button>

//                     <button
//                       onClick={() => handleShareItinerary(bookingTravelers, segments, locatorCode)}
//                       disabled={!isMarkupSaved[locatorCode]}
//                       className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!isMarkupSaved[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-emerald-600 hover:bg-emerald-700"}`}
//                     >
//                       <Share2 className="w-5 h-5" />
//                       Share Details
//                     </button>

//                     <button
//                       onClick={() => handleAirTicketing(locatorCode)}
//                       disabled={isGenerating[locatorCode] || !isMarkupSaved[locatorCode]}
//                       className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
//                         isGenerating[locatorCode] || !isMarkupSaved[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-purple-600 hover:bg-purple-700"
//                       }`}
//                     >
//                       {isGenerating[locatorCode] ? (
//                         <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
//                       ) : (
//                         <Plane className="w-5 h-5" />
//                       )}
//                       {isGenerating[locatorCode] ? "Generating..." : "Generate Ticket"}
//                     </button>

//                     <div className="relative group">
//                       <button
//                         onClick={() => handleAirCancelTicketingReq(locatorCode)}
//                         disabled={isCancelled || isCancelling || !isMarkupSaved[locatorCode]}
//                         className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
//                           isCancelled || isCancelling || !isMarkupSaved[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-red-600 hover:bg-red-700"
//                         }`}
//                       >
//                         {isCancelling ? (
//                           <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
//                         ) : (
//                           <XCircle className="w-5 h-5" />
//                         )}
//                         {isCancelling ? "Cancelling..." : "Cancel Booking"}
//                       </button>

//                       {isCancelled && (
//                         <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 hidden group-hover:block">
//                           <div className="bg-slate-800 text-white text-sm px-3 py-2 rounded-lg whitespace-nowrap">
//                             Booking already cancelled
//                             <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-800"></div>
//                           </div>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             )
//           })}
//           <div className="text-center mt-12 print:hidden">
//             <Link
//               to="/"
//               className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold text-lg transition-colors duration-200 group"
//             >
//               <MapPin className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
//               Return to Homepage
//             </Link>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }

// export default TicketingSuccess
// "use client"

// import { useLocation, Link } from "react-router-dom"
// import {
//   CheckCircle2,
//   Download,
//   Printer,
//   Share2,
//   XCircle,
//   Plane,
//   Clock,
//   MapPin,
//   User,
//   Mail,
//   Phone,
//   CreditCard,
//   Users,
//   Star,
//   Percent,
//   Armchair,
//   Gift,
//   Save,
//   CheckCircle,
//   Shield,
//   AlertTriangle,
//   Info,
//   Calendar,
//   Plus,
//   Award
// } from "lucide-react"
// import { useState, useEffect } from "react"
// import jsPDF from "jspdf"
// import autoTable from "jspdf-autotable"
// import urbaneLogo from "../assets/logo.png"
// import { AirCancelTicketingReq, AirTicketingReq } from "../api/api"

// const TicketingSuccess = () => {
//   const location = useLocation()
//   const { supplierLocatorCode, traceId } = location.state || {}
//   const [universalRecords, setUniversalRecords] = useState([])
//   const [recordData, setRecordData] = useState({})
//   const [successMessage, setSuccessMessage] = useState("")
//   const [isGenerating, setIsGenerating] = useState({})
//   const [tickets, setTickets] = useState({})

//   const [markupData, setMarkupData] = useState({
//     flightMarkup: { type: "percentage", value: 0 },
//     seatMarkup: { type: "percentage", value: 0 },
//     addonsMarkup: { type: "percentage", value: 0 },
//   })

//   const [error, setError] = useState("")
//   const [isLoading, setIsLoading] = useState(false)

//   const calculateMarkup = (baseAmount, markup) => {
//     // if (markup.type === "percentage") {
//     //   return (baseAmount * markup.value) / 100
//     // }
//     return markup.value
//   }

//   useEffect(() => {
//     const storedValue = sessionStorage.getItem("ticketResponse")

//     if (!storedValue) {
//       console.error("ticketResponse not found in sessionStorage")
//       setSuccessMessage("No booking data found. Please try again.")
//       return
//     }

//     try {
//       const response = JSON.parse(storedValue)
//       console.log("Parsed response:", response)

//       // Normalize response to always be an array
//       const responseArray = Array.isArray(response) ? response : [response]
      
//       // Extract UniversalRecords from each response
//       const universalRecords = responseArray
//         .map(res => res?.["UniversalRecordRetrieveRsp"]?.["universal:UniversalRecord"])
//         .filter(Boolean)
      
//       // Normalize UniversalRecords to always be an array
//       const universalRecordArray = universalRecords.flatMap(record => 
//         Array.isArray(record) ? record : [record]
//       )

//       if (universalRecordArray.length === 0) {
//         console.error("No UniversalRecord found in response")
//         setSuccessMessage("No booking data available.")
//         return
//       }

//       setUniversalRecords(universalRecordArray)

//       // Process each UniversalRecord
//       const newRecordData = {}
//       universalRecordArray.forEach(record => {

//         const locatorCode = record?.LocatorCode
//         const gdslocatorCode = record?.["universal:ProviderReservationInfo"]?.LocatorCode || "N/A"
        
//         // Normalize AirReservation
//         const airReservations = Array.isArray(record?.["air:AirReservation"])
//           ? record["air:AirReservation"]
//           : record?.["air:AirReservation"]
//             ? [record["air:AirReservation"]]
//             : []

//         // Normalize BookingTraveler
//         const travelers = Array.isArray(record?.["common_v52_0:BookingTraveler"])
//           ? record["common_v52_0:BookingTraveler"]
//           : record?.["common_v52_0:BookingTraveler"]
//             ? [record["common_v52_0:BookingTraveler"]]
//             : []

//         // Normalize AirSeatAssignment
//         const freeSeats = Array.isArray(record?.["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"])
//           ? record["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"]
//           : record?.["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"]
//             ? [record["common_v52_0:BookingTraveler"]["common_v52_0:AirSeatAssignment"]]
//             : []

//         // Process Optional Services
//         const optionalServices = airReservations.flatMap(reservation => {
//           const services = reservation?.["air:OptionalServices"]?.["air:OptionalService"]
//           const total = reservation?.["air:OptionalServices"]?.["air:OptionalServicesTotal"]
//           return { services: Array.isArray(services) ? services : services ? [services] : [], total }
//         })
//         newRecordData[locatorCode] = {
//           locatorCode: locatorCode,
//           gdspnr: gdslocatorCode,
//           airlinepnr: airReservations[0]?.["common_v52_0:SupplierLocator"]?.SupplierLocatorCode || "N/A",
//           airReservations,
//           bookingTravelers: travelers,
//           formOfPayment: record?.["common_v52_0:FormOfPayment"] || null,
//           freeSeats,
//           optionalServices: optionalServices.map(os => os.services).flat(),
//           optionalServiceTotal: optionalServices.find(os => os.total)?.total || null,
//           isCancelled: record?.Status === "Cancelled",
//           isCancelling: false
//         }
//       })
//       setRecordData(newRecordData)
//     } catch (error) {
//       console.error("Error parsing ticketResponse:", error)
//       setSuccessMessage("Failed to load booking data. Please try again.")
//     }
//   }, [])

//   const getSeatForSegment = (segmentKey, freeSeats, optionalServices) => {
//     const seatService = optionalServices.find(
//       service =>
//         service.Type === "PreReservedSeatAssignment" &&
//         service?.["common_v52_0:ServiceData"]?.AirSegmentRef === segmentKey
//     )

//     const free = Array.isArray(freeSeats) ? freeSeats : freeSeats ? [freeSeats] : []
//     const freeSeat = free.find(seat => seat.SegmentRef === segmentKey)

//     return seatService?.["common_v52_0:ServiceData"]?.Data || freeSeat?.Seat || "Preferred Seats"
//   }

//   // const handleDownloadInvoice = (traveler, segments, locatorCode) => {
//   //   const doc = new jsPDF()
//   //   const imgWidth = 40
//   //   const imgHeight = 20
//   //   doc.addImage(urbaneLogo, "PNG", 10, 10, imgWidth, imgHeight)
//   //   doc.setFontSize(24)
//   //   doc.text("Urbane", 60, 20)
//   //   doc.setFontSize(12)
//   //   doc.text(`Invoice #${locatorCode || "N/A"}`, 180, 20, { align: "right" })
//   //   doc.setFontSize(16)
//   //   doc.text("PNR Confirmation", 10, 40)

//   //   const travelerTable = [
//   //     ["PNR", locatorCode || "N/A"],
//   //     ["Issue Date", new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })],
//   //     [
//   //       "Passenger",
//   //       traveler
//   //         ? `${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${
//   //             traveler?.["common_v52_0:BookingTravelerName"]?.First || ""
//   //           } ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}`
//   //         : "Unknown Traveler"
//   //     ],
//   //     ["Passenger Type", traveler?.TravelerType || "N/A"],
//   //     ["Contact", traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"],
//   //     ["Email", traveler?.["common_v52_0:Email"]?.EmailID || "N/A"]
//   //   ]

//   //   autoTable(doc, {
//   //     startY: 50,
//   //     head: [["Description", "Details"]],
//   //     body: travelerTable,
//   //     theme: "grid",
//   //     styles: { fontSize: 10, cellPadding: 3 },
//   //     headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255] }
//   //   })

//   //   doc.setFontSize(14)
//   //   doc.text("Itinerary", 10, doc.lastAutoTable.finalY + 10)
//   //   const itineraryTable = segments.map(segment => [
//   //     `${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"} (${segment?.Origin || "N/A"} → ${segment?.Destination || "N/A"})`,
//   //     getSeatForSegment(segment?.Key, recordData[locatorCode]?.freeSeats, recordData[locatorCode]?.optionalServices)
//   //   ])

//   //   autoTable(doc, {
//   //     startY: doc.lastAutoTable.finalY + 15,
//   //     head: [["Flight", "Seat"]],
//   //     body: itineraryTable,
//   //     theme: "grid",
//   //     styles: { fontSize: 9, cellPadding: 3 },
//   //     headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255] }
//   //   })

//   //   const username = traveler?.["common_v52_0:BookingTravelerName"]?.Last || "passenger"
//   //   doc.save(`pnr_confirmation_${username}_${locatorCode || "unknown"}.pdf`)
//   // }
//   // const handleDownloadInvoice = (traveler, segments, locatorCode, gdspnr, airlinepnr, airReservations, optionalServices, optionalServiceTotal) => {
//   //   const doc = new jsPDF()
//   //   const pageWidth = doc.internal.pageSize.getWidth()
//   //   const pageHeight = doc.internal.pageSize.getHeight()
//   //   const margin = 10
//   //   let currentY = margin

//   //   // Header Section (Mimics JSX header with gradient and logo)
//   //   doc.setFillColor(37, 99, 235) // Approx bg-blue-600
//   //   doc.rect(0, 0, pageWidth, 50, 'F')
//   //   doc.addImage(urbaneLogo, "PNG", margin, currentY, 40, 20)
//   //   doc.setFontSize(24)
//   //   doc.setTextColor(255, 255, 255)
//   //   doc.text("Urbane", margin + 50, currentY + 15)
//   //   doc.setFontSize(12)
//   //   doc.text(`Invoice #${gdspnr || "N/A"}`, pageWidth - margin - 10, currentY + 15, { align: "right" })
//   //   doc.setFontSize(16)
//   //   doc.text("Flight Confirmation", margin, currentY + 35)
//   //   currentY += 50

//   //   // Booking Reference (GDS PNR and Airline PNR)
//   //   doc.setFillColor(255, 255, 255, 0.1) // Approx bg-white/10
//   //   // doc.roundedRect(pageWidth - 80 - margin, currentY, 80, 40, 5, 'F')
//   //   doc.roundedRect(pageWidth - 80 - margin, currentY, 80, 40, 5, 5, 'F');
//   //   doc.setFontSize(10)
//   //   doc.setTextColor(147, 197, 253) // Approx text-blue-100
//   //   doc.text("GDS PNR", pageWidth - 70 - margin, currentY + 10)
//   //   doc.setFontSize(12)
//   //   doc.setTextColor(255, 255, 255)
//   //   doc.text(gdspnr || "N/A", pageWidth - 70 - margin, currentY + 18)
//   //   doc.setFontSize(10)
//   //   doc.setTextColor(147, 197, 253)
//   //   doc.text("Airline PNR", pageWidth - 70 - margin, currentY + 28)
//   //   doc.setFontSize(11)
//   //   doc.setTextColor(255, 255, 255)
//   //   doc.text(airlinepnr || "N/A", pageWidth - 70 - margin, currentY + 36)
//   //   currentY += 50

//   //   // Passenger Information Section
//   //   doc.setFillColor(241, 245, 249) // Approx bg-slate-50
//   //   doc.roundedRect(margin, currentY, pageWidth - 2 * margin, 80, 5, 5, 'F')    
//   //   doc.setFillColor(191, 219, 254) // Approx bg-blue-100
//   //   doc.circle(margin + 10, currentY + 15, 10, 'F')
//   //   doc.setFontSize(14)
//   //   doc.setTextColor(15, 23, 42) // Approx text-slate-800
//   //   doc.text("Passenger Information", margin + 30, currentY + 18)
//   //   currentY += 25

//   //   const travelerTable = [
//   //     ["Full Name", `${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}`],
//   //     ["Contact Number", traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"],
//   //     ["Email Address", traveler?.["common_v52_0:Email"]?.EmailID || "N/A"],
//   //     ["Passenger Type", traveler?.TravelerType || "N/A"]
//   //   ]

//   //   autoTable(doc, {
//   //     startY: currentY,
//   //     head: [["Field", "Details"]],
//   //     body: travelerTable,
//   //     theme: "grid",
//   //     styles: { fontSize: 8, cellPadding: 2, textColor: [15, 23, 42] },
//   //     headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 8 },
//   //     margin: { left: margin + 10, right: margin + 10 },
//   //     tableWidth: pageWidth - 4 * margin
//   //   })
//   //   currentY = doc.lastAutoTable.finalY + 10

//   //   // Flight Itinerary Section
//   //   doc.setFillColor(219, 234, 254) // Approx bg-gradient-to-r from-blue-50
//   //   doc.roundedRect(margin, currentY, pageWidth - 2 * margin, segments.length * 40 + 20, 5, 5, 'F')
//   //   doc.setFillColor(224, 231, 255) // Approx bg-indigo-100
//   //   doc.circle(margin + 10, currentY + 15, 10, 'F')
//   //   doc.setFontSize(14)
//   //   doc.setTextColor(15, 23, 42)
//   //   doc.text("Flight Itinerary", margin + 30, currentY + 18)
//   //   currentY += 25

//   //   const itineraryTable = segments.map(segment => [
//   //     `${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"} (${segment?.Origin || "N/A"} → ${segment?.Destination || "N/A"})`,
//   //     getSeatForSegment(segment?.Key, recordData[locatorCode]?.freeSeats, recordData[locatorCode]?.optionalServices)
//   //   ])

//   //   autoTable(doc, {
//   //     startY: currentY,
//   //     head: [["Flight", "Seat"]],
//   //     body: itineraryTable,
//   //     theme: "grid",
//   //     styles: { fontSize: 8, cellPadding: 2, textColor: [15, 23, 42] },
//   //     headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 8 },
//   //     margin: { left: margin + 10, right: margin + 10 },
//   //     tableWidth: pageWidth - 4 * margin
//   //   })
//   //   currentY = doc.lastAutoTable.finalY + 10

//   //   // Flight Schedule Section
//   //   doc.setFillColor(241, 245, 249) // Approx bg-white for table
//   //   doc.roundedRect(margin, currentY, pageWidth - 2 * margin, segments.length * 20 + 30, 5, 5, 'F')
//   //   doc.setFillColor(167, 243, 208) // Approx bg-emerald-100
//   //   doc.circle(margin + 10, currentY + 15, 10, 'F')
//   //   doc.setFontSize(14)
//   //   doc.setTextColor(15, 23, 42)
//   //   doc.text("Flight Schedule", margin + 30, currentY + 18)
//   //   currentY += 25

//   //   const scheduleTable = segments.map(segment => [
//   //     `${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"}`,
//   //     segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A",
//   //     segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A",
//   //     `${segment?.TravelTime || "N/A"} min`,
//   //     segment?.CabinClass || "N/A"
//   //   ])

//   //   autoTable(doc, {
//   //     startY: currentY,
//   //     head: [["Flight", "Departure", "Arrival", "Duration", "Class"]],
//   //     body: scheduleTable,
//   //     theme: "grid",
//   //     styles: { fontSize: 7, cellPadding: 2, textColor: [15, 23, 42] },
//   //     headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 7 },
//   //     margin: { left: margin + 10, right: margin + 10 },
//   //     tableWidth: pageWidth - 4 * margin
//   //   })
//   //   currentY = doc.lastAutoTable.finalY + 10

//   //   // Pricing Details Section
//   //   doc.setFillColor(204, 251, 241) // Approx bg-gradient-to-r from-emerald-50
//   //   doc.roundedRect(margin, currentY, pageWidth - 2 * margin, 60, 5, 5, 'F')
//   //   doc.setFillColor(167, 243, 208) // Approx bg-emerald-100
//   //   doc.circle(margin + 10, currentY + 15, 10, 'F')
//   //   doc.setFontSize(14)
//   //   doc.setTextColor(15, 23, 42)
//   //   doc.text("Pricing Details", margin + 30, currentY + 18)
//   //   currentY += 25

//   //   const pricingTable = [
//   //     ["Base Price", airReservations[0]?.["air:AirPricingInfo"]?.BasePrice || "N/A"],
//   //     ["Taxes & Fees", airReservations[0]?.["air:AirPricingInfo"]?.Taxes || "N/A"],
//   //     ["Total Amount", airReservations[0]?.["air:AirPricingInfo"]?.TotalPrice || "N/A"]
//   //   ]

//   //   autoTable(doc, {
//   //     startY: currentY,
//   //     head: [["Description", "Amount"]],
//   //     body: pricingTable,
//   //     theme: "grid",
//   //     styles: { fontSize: 8, cellPadding: 2, textColor: [15, 23, 42] },
//   //     headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255], fontSize: 8 }, // Approx bg-emerald-600
//   //     margin: { left: margin + 10, right: margin + 10 },
//   //     tableWidth: pageWidth - 4 * margin
//   //   })
//   //   currentY = doc.lastAutoTable.finalY + 10

//   //   // Additional Services Section (Conditional)
//   //   if (optionalServices.length > 0) {
//   //     doc.setFillColor(241, 245, 249) // Approx bg-white
//   //     doc.roundedRect(margin, currentY, pageWidth - 2 * margin, optionalServices.length * 20 + 30, 5, 5, 'F')
//   //     doc.setFillColor(221, 214, 254) // Approx bg-purple-100
//   //     doc.circle(margin + 10, currentY + 15, 10, 'F')
//   //     doc.setFontSize(14)
//   //     doc.setTextColor(15, 23, 42)
//   //     doc.text("Additional Services", margin + 30, currentY + 18)
//   //     currentY += 25

//   //     const servicesTable = optionalServices.map(service => [
//   //       service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A",
//   //       service?.TotalPrice || "N/A"
//   //     ])
//   //     servicesTable.push(["Total Services", optionalServiceTotal?.TotalPrice || "N/A"])

//   //     autoTable(doc, {
//   //       startY: currentY,
//   //       head: [["Service", "Price"]],
//   //       body: servicesTable,
//   //       theme: "grid",
//   //       styles: { fontSize: 7, cellPadding: 2, textColor: [15, 23, 42] },
//   //       headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 7 },
//   //       margin: { left: margin + 10, right: margin + 10 },
//   //       tableWidth: pageWidth - 4 * margin
//   //     })
//   //     currentY = doc.lastAutoTable.finalY + 10
//   //   }

//   //   const username = traveler?.["common_v52_0:BookingTravelerName"]?.Last || "passenger"
//   //   doc.save(`pnr_confirmation_${username}_${locatorCode || "unknown"}.pdf`)
//   // }

//   const generateFlightInvoicePDF = (recordData, locatorCode, traveler, segments, gdspnr, airlinepnr, airReservations, optionalServices, optionalServiceTotal) => {
//     const doc = new jsPDF();
//     const pageWidth = doc.internal.pageSize.getWidth();
//     const pageHeight = doc.internal.pageSize.getHeight();
//     const margin = 10;
//     let currentY = margin;

//     // Header Section: Logo, Title, and PNRs
//     doc.setFillColor(37, 99, 235); // bg-blue-600
//     doc.rect(0, 0, pageWidth, 50, 'F');
//     doc.addImage(urbaneLogo, "PNG", margin, currentY, 40, 20);
//     doc.setFontSize(24);
//     doc.setTextColor(255, 255, 255);
//     doc.text("Urbane", margin + 50, currentY + 15);
//     doc.setFontSize(12);
//     doc.text(`Invoice #${gdspnr || "N/A"}`, pageWidth - margin - 10, currentY + 15, { align: "right" });
//     doc.setFontSize(16);
//     doc.text("Flight Confirmation", margin, currentY + 35);
//     currentY += 50;

//     // Booking Reference (GDS PNR and Airline PNR)
//     doc.setFillColor(255, 255, 255, 0.1); // bg-white/10
//     doc.roundedRect(pageWidth - 80 - margin, currentY, 80, 40, 5, 5, 'F');
//     doc.setFontSize(10);
//     doc.setTextColor(147, 197, 253); // text-blue-100
//     doc.text("GDS PNR", pageWidth - 70 - margin, currentY + 10);
//     doc.setFontSize(12);
//     doc.setTextColor(255, 255, 255);
//     doc.text(gdspnr || "N/A", pageWidth - 70 - margin, currentY + 18);
//     doc.setFontSize(10);
//     doc.setTextColor(147, 197, 253);
//     doc.text("Airline PNR", pageWidth - 70 - margin, currentY + 28);
//     doc.setFontSize(11);
//     doc.setTextColor(255, 255, 255);
//     doc.text(airlinepnr || "N/A", pageWidth - 70 - margin, currentY + 36);
//     currentY += 50;

//     // Passenger Information Section
//     doc.setFillColor(241, 245, 249); // bg-slate-50
//     doc.roundedRect(margin, currentY, pageWidth - 2 * margin, 80, 5, 5, 'F');
//     doc.setFillColor(191, 219, 254); // bg-blue-100
//     doc.circle(margin + 10, currentY + 15, 10, 'F');
//     doc.setFontSize(14);
//     doc.setTextColor(15, 23, 42); // text-slate-800
//     doc.text("Passenger Information", margin + 30, currentY + 18);
//     currentY += 25;

//     const travelerTable = [
//       ["Full Name", `${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}`],
//       ["Contact Number", traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"],
//       ["Email Address", traveler?.["common_v52_0:Email"]?.EmailID || "N/A"],
//       ["Passenger Type", traveler?.TravelerType || "N/A"],
//     ];

//     autoTable(doc, {
//       startY: currentY,
//       head: [["Field", "Details"]],
//       body: travelerTable,
//       theme: "grid",
//       styles: { fontSize: 8, cellPadding: 2, textColor: [15, 23, 42] },
//       headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 8 },
//       margin: { left: margin + 10, right: margin + 10 },
//       tableWidth: pageWidth - 4 * margin,
//     });
//     currentY = doc.lastAutoTable.finalY + 10;

//     // Flight Itinerary Section
//     doc.setFillColor(219, 234, 254); // bg-blue-50
//     doc.roundedRect(margin, currentY, pageWidth - 2 * margin, segments.length * 40 + 20, 5,5, 'F');
//     doc.setFillColor(224, 231, 255); // bg-indigo-100
//     doc.circle(margin + 10, currentY + 15, 10, 'F');
//     doc.setFontSize(14);
//     doc.setTextColor(15, 23, 42);
//     doc.text("Flight Itinerary", margin + 30, currentY + 18);
//     currentY += 25;

//     const itineraryTable = segments.map(segment => [
//       `${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"} (${segment?.Origin || "N/A"} → ${segment?.Destination || "N/A"})`,
//       getSeatForSegment(segment?.Key, recordData[locatorCode]?.freeSeats, recordData[locatorCode]?.optionalServices),
//     ]);

//     autoTable(doc, {
//       startY: currentY,
//       head: [["Flight", "Seat"]],
//       body: itineraryTable,
//       theme: "grid",
//       styles: { fontSize: 8, cellPadding: 2, textColor: [15, 23, 42] },
//       headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 8 },
//       margin: { left: margin + 10, right: margin + 10 },
//       tableWidth: pageWidth - 4 * margin,
//     });
//     currentY = doc.lastAutoTable.finalY + 10;

//     // Flight Schedule Section
//     doc.setFillColor(241, 245, 249); // bg-white
//     doc.roundedRect(margin, currentY, pageWidth - 2 * margin, segments.length * 20 + 30, 5, 5, 'F');
//     doc.setFillColor(167, 243, 208); // bg-emerald-100
//     doc.circle(margin + 10, currentY + 15, 10, 'F');
//     doc.setFontSize(14);
//     doc.setTextColor(15, 23, 42);
//     doc.text("Flight Schedule", margin + 30, currentY + 18);
//     currentY += 25;

//     const scheduleTable = segments.map(segment => [
//       `${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"}`,
//       segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A",
//       segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A",
//       `${segment?.TravelTime || "N/A"} min`,
//       segment?.CabinClass || "N/A",
//     ]);

//     autoTable(doc, {
//       startY: currentY,
//       head: [["Flight", "Departure", "Arrival", "Duration", "Class"]],
//       body: scheduleTable,
//       theme: "grid",
//       styles: { fontSize: 7, cellPadding: 2, textColor: [15, 23, 42] },
//       headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 7 },
//       margin: { left: margin + 10, right: margin + 10 },
//       tableWidth: pageWidth - 4 * margin,
//     });
//     currentY = doc.lastAutoTable.finalY + 10;

//     // Pricing Details Section
//     doc.setFillColor(204, 251, 241); // bg-emerald-50
//     doc.roundedRect(margin, currentY, pageWidth - 2 * margin, 60, 5, 5,'F');
//     doc.setFillColor(167, 243, 208); // bg-emerald-100
//     doc.circle(margin + 10, currentY + 15, 10, 'F');
//     doc.setFontSize(14);
//     doc.setTextColor(15, 23, 42);
//     doc.text("Pricing Details", margin + 30, currentY + 18);
//     currentY += 25;

//     const pricingTable = [
//       ["Base Price", airReservations[0]?.["air:AirPricingInfo"]?.BasePrice || "N/A"],
//       ["Taxes & Fees", airReservations[0]?.["air:AirPricingInfo"]?.Taxes || "N/A"],
//       ["Total Amount", airReservations[0]?.["air:AirPricingInfo"]?.TotalPrice || "N/A"],
//     ];

//     autoTable(doc, {
//       startY: currentY,
//       head: [["Description", "Amount"]],
//       body: pricingTable,
//       theme: "grid",
//       styles: { fontSize: 8, cellPadding: 2, textColor: [15, 23, 42] },
//       headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255], fontSize: 8 },
//       margin: { left: margin + 10, right: margin + 10 },
//       tableWidth: pageWidth - 4 * margin,
//     });
//     currentY = doc.lastAutoTable.finalY + 10;

//     // Additional Services Section (Conditional)
//     if (optionalServices.length > 0) {
//       doc.setFillColor(241, 245, 249); // bg-white
//       doc.roundedRect(margin, currentY, pageWidth - 2 * margin, optionalServices.length * 20 + 30, 5, 5, 'F');
//       doc.setFillColor(221, 214, 254); // bg-purple-100
//       doc.circle(margin + 10, currentY + 15, 10, 'F');
//       doc.setFontSize(14);
//       doc.setTextColor(15, 23, 42);
//       doc.text("Additional Services", margin + 30, currentY + 18);
//       currentY += 25;

//       const servicesTable = optionalServices.map(service => [
//         service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A",
//         service?.TotalPrice || "N/A",
//       ]);
//       servicesTable.push(["Total Services", optionalServiceTotal?.TotalPrice || "N/A"]);

//       autoTable(doc, {
//         startY: currentY,
//         head: [["Service", "Price"]],
//         body: servicesTable,
//         theme: "grid",
//         styles: { fontSize: 7, cellPadding: 2, textColor: [15, 23, 42] },
//         headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 7 },
//         margin: { left: margin + 10, right: margin + 10 },
//         tableWidth: pageWidth - 4 * margin,
//       });
//     }

//     // Save the PDF
//     const username = traveler?.["common_v52_0:BookingTravelerName"]?.Last || "passenger";
//     doc.save(`pnr_confirmation_${username}_${locatorCode || "unknown"}.pdf`);
//   };

//   const handlePrintTicket = () => {
//     window.print()
//   }

//   const handleShareItinerary = async (traveler, segments, locatorCode) => {
//     const itineraryText = segments
//       .map(
//         segment =>
//           `Flight: ${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"} (${segment?.Origin || "N/A"} → ${segment?.Destination || "N/A"})\nDeparture: ${
//             segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A"
//           }\nArrival: ${
//             segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A"
//           }\nSeat: ${getSeatForSegment(segment?.Key, recordData[locatorCode]?.freeSeats, recordData[locatorCode]?.optionalServices)}`
//       )
//       .join("\n\n")

//     const shareText = `PNR Confirmation\nPNR: ${locatorCode || "N/A"}\nPassenger: ${
//       traveler
//         ? `${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${
//             traveler?.["common_v52_0:BookingTravelerName"]?.First || ""
//           } ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}`
//         : "Unknown Traveler"
//     }\nContact: ${traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"}\nEmail: ${
//       traveler?.["common_v52_0:Email"]?.EmailID || "N/A"
//     }\n${itineraryText}\nTotal Price: N/A`

//     if (navigator.share) {
//       try {
//         await navigator.share({
//           title: "PNR Confirmation",
//           text: shareText
//         })
//       } catch (error) {
//         console.error("Error sharing itinerary:", error)
//       }
//     } else {
//       navigator.clipboard.writeText(shareText)
//       setSuccessMessage("PNR details copied to clipboard!")
//       setTimeout(() => setSuccessMessage(""), 3000)
//     }
//   }

//   const handleAirCancelTicketingReq = async (locatorCode) => {
//     if (recordData[locatorCode]?.isCancelled) return
//     setRecordData(prev => ({
//       ...prev,
//       [locatorCode]: { ...prev[locatorCode], isCancelling: true }
//     }))

//     try {
//       const requestData = {
//         universalLocatorCode: locatorCode,
//         traceId: traceId
//       }
      
//       console.log("Request data ",requestData)
//       const response = await AirCancelTicketingReq(requestData)
//       setRecordData(prev => ({
//         ...prev,
//         [locatorCode]: { ...prev[locatorCode], isCancelled: true, isCancelling: false }
//       }))
//       setSuccessMessage(`PNR ${locatorCode} cancelled successfully!`)
//       setTimeout(() => setSuccessMessage(""), 3000)
//     } catch (error) {
//       console.error("Error cancelling PNR:", error)
//       const isAlreadyCancelled =
//         error?.response?.status === 400 &&
//         error?.response?.data?.error?.includes(`Universal Record ${locatorCode} has already been cancelled`)
//       if (isAlreadyCancelled) {
//         setRecordData(prev => ({
//           ...prev,
//           [locatorCode]: { ...prev[locatorCode], isCancelled: true, isCancelling: false }
//         }))
//         setSuccessMessage(`PNR ${locatorCode} was already cancelled.`)
//       } else {
//         setSuccessMessage(`Failed to cancel PNR ${locatorCode}. Please try again.`)
//       }
//       setTimeout(() => setSuccessMessage(""), 3000)
//     }
//   }

//   const getAirlineLogo = (carrier) => {
//     return `https://pics.avs.io/al_square/120/120/${carrier}.png`
//   }

//   const handleAirTicketing = async (locatorCode) => {
//     setIsGenerating(prev => ({ ...prev, [locatorCode]: true }))
//     // const storedReservations = JSON.parse(sessionStorage.getItem("flight_reservations")) || []
//     // const reservation = storedReservations.find(res => res.reservationLocatorCode === locatorCode)

//     // if (!reservation) {
//     //   console.warn(`No reservation found for locator: ${locatorCode}`)
//     //   setSuccessMessage(`No reservation found for PNR ${locatorCode}.`)
//     //   setIsGenerating(prev => ({ ...prev, [locatorCode]: false }))
//     //   setTimeout(() => setSuccessMessage(""), 3000)
//     //   return
//     // }

//     const allTickets = []

//     try {
//       const requestData = {
//         locatorCode: locatorCode,
//         traceId: traceId
//       }

//       console.log("Air ticketing request:", requestData)

//       const response = await AirTicketingReq(requestData)
//       console.log("Air ticketing response:", response)

//       const airEtrs = response?.data?.AirTicketingRsp?.["air:ETR"]
//       const etrs = Array.isArray(airEtrs) ? airEtrs : airEtrs ? [airEtrs] : []

//       if (etrs.length === 0) {
//         console.warn("No ETRs found in response for locator:", reservation.reservationLocatorCode)
//         setSuccessMessage(`No tickets found for PNR ${locatorCode}.`)
//         setTimeout(() => setSuccessMessage(""), 3000)
//         return
//       }

//       for (const etr of etrs) {
//         const tickets = Array.isArray(etr?.["air:Ticket"])
//           ? etr["air:Ticket"]
//           : etr?.["air:Ticket"]
//             ? [etr["air:Ticket"]]
//             : []

//         if (tickets.length === 0) {
//           console.warn("No tickets found in ETR:", etr)
//           continue
//         }

//         for (const ticket of tickets) {
//           if (ticket?.TicketNumber) {
//             allTickets.push(ticket.TicketNumber)
//           } else {
//             console.warn("Invalid ticket structure or missing TicketNumber:", ticket)
//           }
//         }
//       }

//       if (allTickets.length > 0) {
//         setTickets(prev => ({ ...prev, [locatorCode]: allTickets }))
//         setSuccessMessage(`Air ticketing completed for PNR ${locatorCode}! Ticket numbers: ${allTickets.join(", ")}`)
//       } else {
//         setSuccessMessage(`No valid tickets found for PNR ${locatorCode}.`)
//       }
//       setTimeout(() => setSuccessMessage(""), 3000)
//     } catch (error) {
//       console.error("Error in air ticketing:", error)
//       setSuccessMessage(`Air ticketing failed for PNR ${locatorCode}: ${error.message || "Unknown error"}`)
//       setTimeout(() => setSuccessMessage(""), 3000)
//     } finally {
//       setIsGenerating(prev => ({ ...prev, [locatorCode]: false }))
//     }
//   }

//   const flightMarkupAmount = calculateMarkup(0 || 0, markupData.flightMarkup)
//   const seatMarkupAmount = calculateMarkup(9 || 0, markupData.seatMarkup)
//   const addonsMarkupAmount = calculateMarkup(7 || 0, markupData.addonsMarkup)

//   const totalMarkup = flightMarkupAmount + seatMarkupAmount + addonsMarkupAmount
//   const finalTotal = (5000 || 0) + totalMarkup

//   const handleMarkupChange = (category, field, value) => {
//     setMarkupData((prev) => ({
//       ...prev,
//       [category]: {
//         ...prev[category],
//         [field]: field === "value" ? Number.parseFloat(value) || 0 : value,
//       },
//     }))
//   }

//   const handleSaveMarkup = async () => {
//     setIsLoading(true)
//     try {
//       console.log("Saving markup data:", markupData)
//       setSuccessMessage("Markup saved successfully!")
//       setTimeout(() => setSuccessMessage(""), 3000)
//     } catch (err) {
//       setError("Failed to save markup")
//       setTimeout(() => setError(""), 3000)
//     } finally {
//       setIsLoading(false)
//     }
//   }
//   // Format price for display
//   const formatPrice = (price) => {
//     if (typeof price === "string") {
//       return Number.parseFloat(price.replace(/[^\d.]/g, "") || 0).toLocaleString()
//     }
//     return Number.parseFloat(price || 0).toLocaleString()
//   }

  
//   const MarkupInput = ({ label, category, baseAmount, icon: Icon }) => (
//     <div className="bg-white rounded-lg p-4 border border-gray-200">
//       <div className="flex items-center justify-between mb-3">
//         <div className="flex items-center">
//           <Icon className="w-5 h-5 text-blue-600 mr-2" />
//           <span className="font-medium text-gray-800">{label}</span>
//         </div>
//         <span className="text-sm text-gray-600">Base: {baseAmount?.toLocaleString() || 0}</span>
//       </div>

//       <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
//         <div>
//           <label className="block text-xs font-medium text-gray-700 mb-1">Sell Price</label>
//           <input
//             type="text"
//             min="0"
//             step="0.01"
//             value={markupData[category].value}
//             onChange={(e) => handleMarkupChange(category, "value", e.target.value)}
//             className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//             placeholder="0"
//           />
//         </div>

//         <div>
//           <label className="block text-xs font-medium text-gray-700 mb-1">Urbane Charges</label>
//           <div className="px-3 py-2 bg-green-50 border border-green-200 rounded-md text-sm font-medium text-green-700">
//             ₹{calculateMarkup(baseAmount || 0, markupData[category]).toLocaleString()}
//           </div>
//         </div>
//       </div>
//     </div>
//   )

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 pt-16 print:bg-white">
//       {successMessage && (
//         <div className="fixed top-4 right-4 bg-emerald-500 text-white px-6 py-3 rounded-xl shadow-lg animate-fade-in z-50 flex items-center gap-2">
//           <CheckCircle2 className="w-5 h-5" />
//           {successMessage}
//         </div>
//       )}

//       <div className="container mx-auto px-4 py-8">
//         <div className="max-w-6xl mx-auto">
//           <div className="text-center mb-12">
//             <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-100 rounded-full mb-6">
//               <CheckCircle2 className="w-12 h-12 text-emerald-600" />
//             </div>
//             <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">Booking Confirmed!</h1>
//             <p className="text-xl text-slate-600 max-w-2xl mx-auto">
//               Your flight reservation has been successfully processed.
//               {universalRecords.reduce((acc, record) => acc + (recordData[record?.["universal:ProviderReservationInfo"]?.LocatorCode]?.bookingTravelers?.length || 0), 0)} traveler(s) confirmed.
//             </p>
//           </div>

//           {universalRecords.map((record, recordIndex) => {
//             const gdspnr = record?.["universal:ProviderReservationInfo"]?.LocatorCode || "N/A"
//             const airReservationLocatorCode = record?.["air:AirReservation"]?.LocatorCode 
//             const locatorCode = record?.LocatorCode
//             const supplierlocatorCode = record?.["air:AirReservation"]?.['common_v52_0:SupplierLocator'].SupplierLocatorCode || "N/A"
//             const data = recordData[locatorCode] || {}
//             const { airReservations = [], bookingTravelers = [], airlinepnr = "N/A", formOfPayment = null, optionalServices = [], optionalServiceTotal = null, isCancelled = false, isCancelling = false } = data

//             console.log(airReservations)
//             return bookingTravelers.map((traveler, travelerIndex) => {
//               const segments = airReservations.reduce((acc, reservation) => {
//                 const reservationSegments = Array.isArray(reservation?.["air:AirSegment"])
//                   ? reservation["air:AirSegment"]
//                   : reservation?.["air:AirSegment"]
//                     ? [reservation["air:AirSegment"]]
//                     : []
//                 return [...acc, ...reservationSegments]
//               }, [])

//               return (
//                 <div
//                   key={`${recordIndex}-${travelerIndex}`}
//                   className="bg-white rounded-3xl shadow-xl mb-8 overflow-hidden border border-slate-200 print:shadow-none print:border-none print:mb-4"
//                 >
//                   <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white">
//                     <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
//                       <div className="flex items-center gap-4">
//                         <img src={urbaneLogo || "/placeholder.svg"} alt="Urbane Logo" className="h-12 w-auto" />
//                         <div>
//                           <h2 className="text-2xl font-bold">Flight Confirmation</h2>
//                           <p className="text-blue-100">Booking Reference</p>
//                         </div>
//                       </div>
//                       <div className="text-right">
//                         <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
//                           <p className="text-sm text-blue-100 mb-1">GDS PNR</p>
//                           <p className="text-xl font-bold">{gdspnr}</p>
//                           <p className="text-sm text-blue-100 mb-1 mt-2">Airline PNR</p>
//                           <p className="text-lg font-semibold">{airlinepnr}</p>
//                         </div>
//                       </div>
//                     </div>
//                   </div>

//                   {tickets[airReservationLocatorCode]?.length > 0 && (
//                     <div className="bg-gradient-to-r from-blue-300 to-indigo-400 text-white px-8 py-2">
//                       <div className="flex flex-col justify-between items-end">
//                         <div className="flex items-center">
//                           <div>
//                             <h2 className="text-2xl font-bold">Ticket Number</h2>
//                             {tickets[airReservationLocatorCode].map((ticket, index) => (
//                               <p key={index} className="text-blue-100">
//                                 {ticket}
//                               </p>
//                             ))}
//                           </div>
//                         </div>
//                       </div>
//                     </div>
//                   )}

//                   <div className="p-8 space-y-8">
//                     <div className="bg-slate-50 rounded-2xl p-6">
//                       <div className="flex items-center gap-3 mb-6">
//                         <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
//                           <User className="w-5 h-5 text-blue-600" />
//                         </div>
//                         <h3 className="text-2xl font-bold text-slate-800">Passenger Information</h3>
//                       </div>

//                       <div className="grid md:grid-cols-2 gap-6">
//                         <div className="space-y-4">
//                           <div className="flex items-center gap-3">
//                             <User className="w-5 h-5 text-slate-500" />
//                             <div>
//                               <p className="text-sm text-slate-500">Full Name</p>
//                               <p className="font-semibold text-slate-800">
//                                 {traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""}{" "}
//                                 {traveler?.["common_v52_0:BookingTravelerName"]?.First || ""}{" "}
//                                 {traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}
//                               </p>
//                             </div>
//                           </div>

//                           <div className="flex items-center gap-3">
//                             <Phone className="w-5 h-5 text-slate-500" />
//                             <div>
//                               <p className="text-sm text-slate-500">Contact Number</p>
//                               <p className="font-semibold text-slate-800">
//                                 {traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"}
//                               </p>
//                             </div>
//                           </div>
//                         </div>

//                         <div className="space-y-4">
//                           <div className="flex items-center gap-3">
//                             <Mail className="w-5 h-5 text-slate-500" />
//                             <div>
//                               <p className="text-sm text-slate-500">Email Address</p>
//                               <p className="font-semibold text-slate-800">
//                                 {traveler?.["common_v52_0:Email"]?.EmailID }
//                               </p>
//                             </div>
//                           </div>

//                           <div className="flex items-center gap-3">
//                             <CreditCard className="w-5 h-5 text-slate-500" />
//                             <div>
//                               <p className="text-sm text-slate-500">Passenger Type</p>
//                               <p className="font-semibold text-slate-800">{traveler?.TravelerType || "N/A"}</p>
//                             </div>
//                           </div>
//                         </div>
//                       </div>
//                     </div>

//                     <div>
//                       <div className="flex items-center gap-3 mb-6">
//                         <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
//                           <Plane className="w-5 h-5 text-indigo-600" />
//                         </div>
//                         <h3 className="text-2xl font-bold text-slate-800">Flight Itinerary</h3>
//                       </div>

//                       <div className="space-y-4">
//                         {segments.map((segment, segIndex) => (
//                           <div
//                             key={segIndex}
//                             className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100"
//                           >
//                             <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
//                               <div className="flex items-center gap-4">
//                                 <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border-2 border-blue-200 overflow-hidden">
//                                   <img
//                                     src={
//                                       getAirlineLogo(segment?.Carrier) ||
//                                       "/placeholder.svg?height=40&width=40&text=" + (segment?.Carrier || "AL")
//                                     }
//                                     alt={`${segment?.Carrier}`}
//                                     className="object-contain"
//                                     onError={(e) => {
//                                       e.target.src =
//                                         "/placeholder.svg?height=40&width=40&text=" + (segment?.Carrier || "AL")
//                                     }}
//                                   />
//                                 </div>
//                                 <div>
//                                   <p className="text-lg font-bold text-slate-800">
//                                     {segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"}
//                                   </p>
//                                   <p className="text-slate-600">
//                                     {segment?.Origin || "N/A"} → {segment?.Destination || "N/A"}
//                                   </p>
//                                 </div>
//                               </div>

//                               <div className="bg-white rounded-lg px-4 py-2 border border-blue-200">
//                                 <p className="text-sm text-slate-500">Seat</p>
//                                 <p className="font-semibold text-slate-800">
//                                   {getSeatForSegment(segment?.Key, data.freeSeats, data.optionalServices)}
//                                 </p>
//                               </div>
//                             </div>
//                           </div>
//                         ))}
//                       </div>
//                     </div>

//                     <div>
//                       <div className="flex items-center gap-3 mb-6">
//                         <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
//                           <Clock className="w-5 h-5 text-emerald-600" />
//                         </div>
//                         <h3 className="text-2xl font-bold text-slate-800">Flight Schedule</h3>
//                       </div>

//                       <div className="overflow-x-auto">
//                         <table className="w-full bg-white rounded-xl border border-slate-200">
//                           <thead className="bg-slate-50">
//                             <tr>
//                               <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Flight</th>
//                               <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Departure</th>
//                               <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Arrival</th>
//                               <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Duration</th>
//                               <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Class</th>
//                             </tr>
//                           </thead>
//                           <tbody className="divide-y divide-slate-200">
//                             {segments.map((segment, segIndex) => (
//                               <tr key={segIndex} className="hover:bg-slate-50">
//                                 <td className="px-6 py-4">
//                                   <div className="font-semibold text-slate-800">
//                                     {segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"}
//                                   </div>
//                                 </td>
//                                 <td className="px-6 py-4 text-slate-600">
//                                   {segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A"}
//                                 </td>
//                                 <td className="px-6 py-4 text-slate-600">
//                                   {segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A"}
//                                 </td>
//                                 <td className="px-6 py-4 text-slate-600">{segment?.TravelTime || "N/A"} min</td>
//                                 <td className="px-6 py-4">
//                                   <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
//                                     {segment?.CabinClass || "N/A"}
//                                   </span>
//                                 </td>
//                               </tr>
//                             ))}
//                           </tbody>
//                         </table>
//                       </div>
//                     </div>

//                     <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-6 border border-emerald-200">
//                       <div className="flex items-center gap-3 mb-6">
//                         <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
//                           <CreditCard className="w-5 h-5 text-emerald-600" />
//                         </div>
//                         <h3 className="text-2xl font-bold text-slate-800">Pricing Details</h3>
//                       </div>
//                       {/* <div className="grid md:grid-cols-3 gap-6">
//                         <div className="bg-white rounded-xl p-4 border border-emerald-200">
//                           <p className="text-sm text-slate-500 mb-1">Base Price</p>
//                           <p className="text-xl font-bold text-slate-800">
//                             {airReservations[0]?.["air:AirPricingInfo"]?.BasePrice || "N/A"}
//                           </p>
//                         </div>
//                         <div className="bg-white rounded-xl p-4 border border-emerald-200">
//                           <p className="text-sm text-slate-500 mb-1">Taxes & Fees</p>
//                           <p className="text-xl font-bold text-slate-800">
//                             {airReservations[0]?.["air:AirPricingInfo"]?.Taxes || "N/A"}
//                           </p>
//                         </div>
//                         <div className="bg-white rounded-xl p-4 border border-emerald-200">
//                           <p className="text-sm text-slate-500 mb-1">Total Amount</p>
//                           <p className="text-2xl font-bold text-emerald-600">
//                             {airReservations[0]?.["air:AirPricingInfo"]?.TotalPrice || "N/A"}
//                           </p>
//                         </div>
//                       </div> */}                       
//                         {/* <div className="bg-white rounded-xl p-4 border border-emerald-200">
//                           <p className="text-sm text-slate-500 mb-1">Base Price</p>
//                           <p className="text-xl font-bold text-slate-800">
//                             {`INR${airReservations.reduce((sum, reservation) => {
//                               const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
//                                 ? reservation["air:AirPricingInfo"]
//                                 : reservation?.["air:AirPricingInfo"]
//                                   ? [reservation["air:AirPricingInfo"]]
//                                   : [];
//                               return sum + pricingInfos.reduce((acc, pricing) => acc + (parseFloat(pricing?.BasePrice?.replace("INR", "")) || 0), 0);
//                             }, 0).toFixed(2)}`}
//                           </p>
//                         </div>
//                         <div className="bg-white rounded-xl p-4 border border-emerald-200">
//                           <p className="text-sm text-slate-500 mb-1">Taxes & Fees</p>
//                           <p className="text-xl font-bold text-slate-800">
//                             {`INR${airReservations.reduce((sum, reservation) => {
//                               const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
//                                 ? reservation["air:AirPricingInfo"]
//                                 : reservation?.["air:AirPricingInfo"]
//                                   ? [reservation["air:AirPricingInfo"]]
//                                   : [];
//                               return sum + pricingInfos.reduce((acc, pricing) => acc + (parseFloat(pricing?.Taxes?.replace("INR", "")) || 0), 0);
//                             }, 0).toFixed(2)}`}
//                           </p>
//                         </div>
//                         <div className="bg-white rounded-xl p-4 border border-emerald-200">
//                           <p className="text-sm text-slate-500 mb-1">Total Amount</p>
//                           <p className="text-2xl font-bold text-emerald-600">
//                             {`INR${airReservations.reduce((sum, reservation) => {
//                               const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
//                                 ? reservation["air:AirPricingInfo"]
//                                 : reservation?.["air:AirPricingInfo"]
//                                   ? [reservation["air:AirPricingInfo"]]
//                                   : [];
//                               return sum + pricingInfos.reduce((acc, pricing) => acc + (parseFloat(pricing?.TotalPrice?.replace("INR", "")) || 0), 0);
//                             }, 0).toFixed(2)}`}
//                           </p>
//                         </div> */}

//                         {/* Find pricing info for the current traveler's passenger type */}
//                         {(() => {
//                           const travelerType = traveler?.TravelerType || "ADT"; // Default to ADT if not specified
//                           let pricingInfo = null;
//                           for (const reservation of airReservations) {
//                             const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
//                               ? reservation["air:AirPricingInfo"]
//                               : reservation?.["air:AirPricingInfo"]
//                                 ? [reservation["air:AirPricingInfo"]]
//                                 : [];
//                             pricingInfo = pricingInfos.find(p => p?.['air:PassengerType'].Code === travelerType);
//                             // console.log(pricingInfo)
//                             if (pricingInfo) break; // Found the matching pricing info
//                           }
//                           return (
//                             <>
//                             <div className="grid md:grid-cols-3 gap-6">
//                               <div className="bg-white rounded-xl p-4 border border-emerald-200">
//                                 <p className="text-sm text-slate-500 mb-1">Base Price</p>
//                                 <p className="text-xl font-bold text-slate-800">
//                                   {pricingInfo?.BasePrice || "INR0.00"}
//                                 </p>
//                               </div>
//                               <div className="bg-white rounded-xl p-4 border border-emerald-200">
//                                 <p className="text-sm text-slate-500 mb-1">Taxes & Fees</p>
//                                 <p className="text-xl font-bold text-slate-800">
//                                   {pricingInfo?.Taxes || "INR0.00"}
//                                 </p>
//                               </div>
//                               <div className="bg-white rounded-xl p-4 border border-emerald-200">
//                                 <p className="text-sm text-slate-500 mb-1">Total Amount</p>
//                                 <p className="text-2xl font-bold text-emerald-600">
//                                   {pricingInfo?.TotalPrice || "INR0.00"}
//                                 </p>
//                               </div>                             
//                               </div>    

//                               <div className="p-6 space-y-6">                            
//                                 <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6 border border-purple-100">
//                                   <h3 className="text-xl font-semibold text-gray-800 flex items-center mb-6">
//                                     <div className="bg-purple-500 p-2 rounded-full mr-3">
//                                       <Plus className="w-5 h-5 text-white" />
//                                     </div>
//                                     Add Charges
//                                   </h3>

//                                   <div className="space-y-4">
//                                     <MarkupInput label="Flight Price" category="flightMarkup" baseAmount={pricingInfo?.TotalPrice} icon={Plane} />

//                                     {/* {6700 > 0 && (
//                                       <MarkupInput label="Seat Selection" category="seatMarkup" baseAmount={600} icon={Armchair} />
//                                     )}

//                                     {700 > 0 && (
//                                       <MarkupInput label="Add-on Services" category="addonsMarkup" baseAmount={800} icon={Gift} />
//                                     )} */}
//                                   </div>

//                                   {/* Save Markup Button */}
//                                   <button
//                                     onClick={handleSaveMarkup}
//                                     disabled={isLoading}
//                                     className="w-full mt-4 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-medium py-3 rounded-lg transition duration-300 flex items-center justify-center"
//                                   >
//                                     <Save className="w-4 h-4 mr-2" />
//                                     {isLoading ? "Saving..." : "Save Markup Settings"}
//                                   </button>
//                                 </div>

//                                 {/* Markup Breakdown */}
//                                 {totalMarkup > 0 && (
//                                   <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-xl p-4 border border-yellow-200">
//                                     <h3 className="font-semibold text-amber-800 flex items-center mb-3">
//                                       <Award className="w-5 h-5 text-amber-600 mr-2" />
//                                       Price Breakdown
//                                     </h3>

//                                     <div className="space-y-2">
//                                       {flightMarkupAmount > 0 && (
//                                         <div className="flex justify-between items-center text-sm">
//                                           <span className="text-amber-700">Flight Markup</span>
//                                           <span className="font-semibold text-amber-800">₹{formatPrice(flightMarkupAmount)}</span>
//                                         </div>
//                                       )}

//                                       {/* {seatsTotal > 0 && seatMarkupAmount > 0 && (
//                                         <div className="flex justify-between items-center text-sm">
//                                           <span className="text-amber-700">Seat Markup</span>
//                                           <span className="font-semibold text-amber-800">₹{formatPrice(seatMarkupAmount)}</span>
//                                         </div>
//                                       )}

//                                       {addOnsTotal > 0 && addonsMarkupAmount > 0 && (
//                                         <div className="flex justify-between items-center text-sm">
//                                           <span className="text-amber-700">Add-ons Markup</span>
//                                           <span className="font-semibold text-amber-800">₹{formatPrice(addonsMarkupAmount)}</span>
//                                         </div>
//                                       )} */}

//                                       <div className="border-t border-amber-200 pt-2 mt-2">
//                                         <div className="flex justify-between items-center">
//                                           <span className="font-semibold text-amber-800">Total Markup</span>
//                                           <span className="font-bold text-amber-900">₹{formatPrice(totalMarkup)}</span>
//                                         </div>
//                                       </div>
//                                     </div>
//                                   </div>
//                                 )}

//                                 {/* Total Section */}
//                                 <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-xl p-4 border-2 border-orange-200">
//                                   <div className="space-y-2">
//                                     <div className="flex justify-between items-center">
//                                       <div className="text-lg font-semibold text-gray-700">Subtotal</div>
//                                       <div className="text-xl font-semibold text-gray-800">₹{formatPrice(6000)}</div>
//                                     </div>

//                                     {totalMarkup > 0 && (
//                                       <div className="flex justify-between items-center">
//                                         <div className="text-lg font-semibold text-amber-700">Total Markup</div>
//                                         <div className="text-xl font-semibold text-amber-800">₹{formatPrice(totalMarkup)}</div>
//                                       </div>
//                                     )}

//                                     <div className="border-t border-orange-200 pt-2">
//                                       <div className="flex justify-between items-center">
//                                         <div className="font-bold text-xl text-gray-800">Final Total</div>
//                                         <div className="text-3xl font-bold text-orange-600">₹{formatPrice(finalTotal)}</div>
//                                       </div>
//                                     </div>
//                                   </div>                                
//                                 </div>                           
//                               </div>
//                             </>
//                           );
//                         })()}                               
//                     </div>

//                     {optionalServices.length > 0 && (
//                       <div>
//                         <div className="flex items-center gap-3 mb-6">
//                           <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
//                             <CreditCard className="w-5 h-5 text-purple-600" />
//                           </div>
//                           <h3 className="text-2xl font-bold text-slate-800">Additional Services</h3>
//                         </div>

//                         <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
//                           <table className="w-full">
//                             <thead className="bg-slate-50">
//                               <tr>
//                                 <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Service</th>
//                                 <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">Price</th>
//                               </tr>
//                             </thead>
//                             <tbody className="divide-y divide-slate-200">
//                               {optionalServices.map((service, idx) => (
//                                 <tr key={idx} className="hover:bg-slate-50">
//                                   <td className="px-6 py-4 text-slate-800">
//                                     {service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A"}
//                                   </td>
//                                   <td className="px-6 py-4 text-right font-semibold text-slate-800">
//                                     {service?.TotalPrice || "N/A"}
//                                   </td>
//                                 </tr>
//                               ))}
//                               <tr className="bg-slate-50 font-semibold">
//                                 <td className="px-6 py-4 text-slate-800">Total Services</td>
//                                 <td className="px-6 py-4 text-right text-slate-800">
//                                   {optionalServiceTotal?.TotalPrice || "N/A"}
//                                 </td>
//                               </tr>
//                             </tbody>
//                           </table>
//                         </div>
//                       </div>
//                     )}
//                   </div>

//                   <div className="bg-slate-50 p-6 print:hidden">
//                     <div className="flex flex-wrap gap-4 justify-center">
//                       <button
//                         onClick={() => 
//                           generateFlightInvoicePDF(recordData, locatorCode, traveler, segments, gdspnr, airlinepnr, airReservations, optionalServices, optionalServiceTotal)}
//                         className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
//                       > 
//                       {/* (traveler, segments, locatorCode, gdspnr, airlinepnr, airReservations, optionalServices, optionalServiceTotal) */}
//                         <Download className="w-5 h-5" />
//                         Download PDF
//                       </button>

//                       <button
//                         onClick={handlePrintTicket}
//                         className="flex items-center gap-2 px-6 py-3 bg-slate-600 text-white rounded-xl hover:bg-slate-700 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
//                       >
//                         <Printer className="w-5 h-5" />
//                         Print Ticket
//                       </button>

//                       <button
//                         onClick={() => handleShareItinerary(traveler, segments, locatorCode)}
//                         className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
//                       >
//                         <Share2 className="w-5 h-5" />
//                         Share Details
//                       </button>

//                       <button
//                         onClick={() => handleAirTicketing(airReservationLocatorCode)}
//                         disabled={isGenerating[airReservationLocatorCode]}
//                         className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
//                           isGenerating[airReservationLocatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-purple-600 hover:bg-purple-700"
//                         }`}
//                       >
//                         {isGenerating[airReservationLocatorCode] ? (
//                           <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
//                         ) : (
//                           <Plane className="w-5 h-5" />
//                         )}
//                         {isGenerating[airReservationLocatorCode] ? "Generating..." : "Generate Ticket"}
//                       </button>

//                       <div className="relative group">
//                         <button
//                           onClick={() => handleAirCancelTicketingReq(locatorCode)}
//                           disabled={isCancelled || isCancelling}
//                           className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
//                             isCancelled || isCancelling ? "bg-slate-400 cursor-not-allowed" : "bg-red-600 hover:bg-red-700"
//                           }`}
//                         >
//                           {isCancelling ? (
//                             <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
//                           ) : (
//                             <XCircle className="w-5 h-5" />
//                           )}
//                           {isCancelling ? "Cancelling..." : "Cancel Booking"}
//                         </button>

//                         {isCancelled && (
//                           <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 hidden group-hover:block">
//                             <div className="bg-slate-800 text-white text-sm px-3 py-2 rounded-lg whitespace-nowrap">
//                               Booking already cancelled
//                               <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-800"></div>
//                             </div>
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               )
//             })
//           })}
//           <div className="text-center mt-12 print:hidden">
//             <Link
//               to="/"
//               className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold text-lg transition-colors duration-200 group"
//             >
//               <MapPin className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
//               Return to Homepage
//             </Link>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }

// export default TicketingSuccess


// "use client"
// import { useLocation, Link } from "react-router-dom"
// import {
//   CheckCircle2,
//   Download,
//   Printer,
//   Share2,
//   XCircle,
//   Plane,
//   Clock,
//   MapPin,
//   User,
//   Mail,
//   Phone,
//   CreditCard,
//   Users,
//   Star,
//   Percent,
//   Armchair,
//   Gift,
//   Save,
//   CheckCircle,
//   Shield,
//   AlertTriangle,
//   Info,
//   Calendar,
//   Plus,
//   Award
// } from "lucide-react"
// import { useState, useEffect } from "react"
// import jsPDF from "jspdf"
// import autoTable from "jspdf-autotable"
// import urbaneLogo from "../assets/logo.png"
// import { AirCancelTicketingReq, AirTicketingReq } from "../api/api"

// const TicketingSuccess = () => {
//   const location = useLocation()
//   const { supplierLocatorCode, traceId } = location.state || {}
//   const [universalRecords, setUniversalRecords] = useState([])
//   const [recordData, setRecordData] = useState({})
//   const [successMessage, setSuccessMessage] = useState("")
//   const [isGenerating, setIsGenerating] = useState({})
//   const [tickets, setTickets] = useState({})
//   const [markupData, setMarkupData] = useState({})
//   const [isMarkupSaved, setIsMarkupSaved] = useState({})
//   const [error, setError] = useState("")
//   const [isLoading, setIsLoading] = useState(false)

//   const calculateMarkup = (baseAmount, sellPrice) => {
//     return sellPrice - baseAmount
//   }
//   useEffect(() => {
//     const bookingContext = JSON.parse(sessionStorage.getItem("bookingContext") || "{}")
//     console.log("Booking Context:", bookingContext)
//     // bookingContext.cooperateInfo
//     // bookingContext.projectId
//   }, [])

//   useEffect(() => {
//     const storedValue = sessionStorage.getItem("ticketResponse")

//     if (!storedValue) {
//       console.error("ticketResponse not found in sessionStorage")
//       setSuccessMessage("No booking data found. Please try again.")
//       return
//     }

//     try {
//       const response = JSON.parse(storedValue)
//       console.log("Parsed response:", response)

//       // Normalize response to always be an array
//       const responseArray = Array.isArray(response) ? response : [response]
      
//       // Extract UniversalRecords from each response
//       const universalRecords = responseArray
//         .map(res => res?.["UniversalRecordRetrieveRsp"]?.["universal:UniversalRecord"])
//         .filter(Boolean)
      
//       // Normalize UniversalRecords to always be an array
//       const universalRecordArray = universalRecords.flatMap(record => 
//         Array.isArray(record) ? record : [record]
//       )

//       if (universalRecordArray.length === 0) {
//         console.error("No UniversalRecord found in response")
//         setSuccessMessage("No booking data available.")
//         return
//       }

//       setUniversalRecords(universalRecordArray)

//       // Process each UniversalRecord
//       const newRecordData = {}
//       universalRecordArray.forEach(record => {
//         const locatorCode = record?.LocatorCode
//         const gdslocatorCode = record?.["universal:ProviderReservationInfo"]?.LocatorCode || "N/A"
        
//         // Normalize AirReservation
//         const airReservations = Array.isArray(record?.["air:AirReservation"])
//           ? record["air:AirReservation"]
//           : record?.["air:AirReservation"]
//             ? [record["air:AirReservation"]]
//             : []

//         // Normalize BookingTraveler
//         const travelers = Array.isArray(record?.["common_v52_0:BookingTraveler"])
//           ? record["common_v52_0:BookingTraveler"]
//           : record?.["common_v52_0:BookingTraveler"]
//             ? [record["common_v52_0:BookingTraveler"]]
//             : []

//         // Normalize AirSeatAssignment
//         const freeSeats = Array.isArray(record?.["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"])
//           ? record["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"]
//           : record?.["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"]
//             ? [record["common_v52_0:BookingTraveler"]["common_v52_0:AirSeatAssignment"]]
//             : []

//         // Process Optional Services
//         const optionalServices = airReservations.flatMap(reservation => {
//           const services = reservation?.["air:OptionalServices"]?.["air:OptionalService"]
//           const total = reservation?.["air:OptionalServices"]?.["air:OptionalServicesTotal"]
//           return { services: Array.isArray(services) ? services : services ? [services] : [], total }
//         })
//         newRecordData[locatorCode] = {
//           locatorCode: locatorCode,
//           gdspnr: gdslocatorCode,
//           airlinepnr: airReservations[0]?.["common_v52_0:SupplierLocator"]?.SupplierLocatorCode || "N/A",
//           airReservations,
//           bookingTravelers: travelers,
//           formOfPayment: record?.["common_v52_0:FormOfPayment"] || null,
//           freeSeats,
//           optionalServices: optionalServices.map(os => os.services).flat(),
//           optionalServiceTotal: optionalServices.find(os => os.total)?.total || null,
//           isCancelled: record?.Status === "Cancelled",
//           isCancelling: false
//         }
//       })
//       setRecordData(newRecordData)
//     } catch (error) {
//       console.error("Error parsing ticketResponse:", error)
//       setSuccessMessage("Failed to load booking data. Please try again.")
//     }
//   }, [])

//   const getSeatForSegment = (segmentKey, freeSeats, optionalServices) => {
//     const seatService = optionalServices.find(
//       service =>
//         service.Type === "PreReservedSeatAssignment" &&
//         service?.["common_v52_0:ServiceData"]?.AirSegmentRef === segmentKey
//     )

//     const free = Array.isArray(freeSeats) ? freeSeats : freeSeats ? [freeSeats] : []
//     const freeSeat = free.find(seat => seat.SegmentRef === segmentKey)

//     return seatService?.["common_v52_0:ServiceData"]?.Data || freeSeat?.Seat || "Preferred Seats"
//   }

//   const generateFlightInvoicePDF = (recordData, locatorCode, travelers, segments, gdspnr, airlinepnr, airReservations, optionalServices, optionalServiceTotal) => {
//     const doc = new jsPDF();
//     const pageWidth = doc.internal.pageSize.getWidth();
//     const pageHeight = doc.internal.pageSize.getHeight();
//     const margin = 10;
//     let currentY = margin;

//     // Header Section: Logo, Title, and PNRs
//     doc.setFillColor(37, 99, 235); // bg-blue-600
//     doc.rect(0, 0, pageWidth, 50, 'F');
//     doc.addImage(urbaneLogo, "PNG", margin, currentY, 40, 20);
//     doc.setFontSize(24);
//     doc.setTextColor(255, 255, 255);
//     doc.text("Urbane", margin + 50, currentY + 15);
//     doc.setFontSize(12);
//     doc.text(`Invoice #${gdspnr || "N/A"}`, pageWidth - margin - 10, currentY + 15, { align: "right" });
//     doc.setFontSize(16);
//     doc.text("Flight Confirmation", margin, currentY + 35);
//     currentY += 50;

//     // Booking Reference (GDS PNR and Airline PNR)
//     doc.setFillColor(255, 255, 255, 0.1); // bg-white/10
//     doc.roundedRect(pageWidth - 80 - margin, currentY, 80, 40, 5, 5, 'F');
//     doc.setFontSize(10);
//     doc.setTextColor(147, 197, 253); // text-blue-100
//     doc.text("GDS PNR", pageWidth - 70 - margin, currentY + 10);
//     doc.setFontSize(12);
//     doc.setTextColor(255, 255, 255);
//     doc.text(gdspnr || "N/A", pageWidth - 70 - margin, currentY + 18);
//     doc.setFontSize(10);
//     doc.setTextColor(147, 197, 253);
//     doc.text("Airline PNR", pageWidth - 70 - margin, currentY + 28);
//     doc.setFontSize(11);
//     doc.setTextColor(255, 255, 255);
//     doc.text(airlinepnr || "N/A", pageWidth - 70 - margin, currentY + 36);
//     currentY += 50;

//     // Passenger Information Section
//     doc.setFillColor(241, 245, 249); // bg-slate-50
//     doc.roundedRect(margin, currentY, pageWidth - 2 * margin, 80, 5, 5, 'F');
//     doc.setFillColor(191, 219, 254); // bg-blue-100
//     doc.circle(margin + 10, currentY + 15, 10, 'F');
//     doc.setFontSize(14);
//     doc.setTextColor(15, 23, 42); // text-slate-800
//     doc.text("Passenger Information", margin + 30, currentY + 18);
//     currentY += 25;

//     const travelerTable = travelers.map(traveler => [
//       `${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}`,
//       traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A",
//       traveler?.["common_v52_0:Email"]?.EmailID || "N/A",
//       traveler?.TravelerType || "N/A"
//     ]);

//     autoTable(doc, {
//       startY: currentY,
//       head: [["Full Name", "Contact Number", "Email Address", "Passenger Type"]],
//       body: travelerTable,
//       theme: "grid",
//       styles: { fontSize: 8, cellPadding: 2, textColor: [15, 23, 42] },
//       headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 8 },
//       margin: { left: margin + 10, right: margin + 10 },
//       tableWidth: pageWidth - 4 * margin,
//     });
//     currentY = doc.lastAutoTable.finalY + 10;

//     // Flight Itinerary Section
//     doc.setFillColor(219, 234, 254); // bg-blue-50
//     doc.roundedRect(margin, currentY, pageWidth - 2 * margin, segments.length * 40 + 20, 5,5, 'F');
//     doc.setFillColor(224, 231, 255); // bg-indigo-100
//     doc.circle(margin + 10, currentY + 15, 10, 'F');
//     doc.setFontSize(14);
//     doc.setTextColor(15, 23, 42);
//     doc.text("Flight Itinerary", margin + 30, currentY + 18);
//     currentY += 25;

//     const itineraryTable = segments.map(segment => [
//       `${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"} (${segment?.Origin || "N/A"} → ${segment?.Destination || "N/A"})`,
//       getSeatForSegment(segment?.Key, recordData[locatorCode]?.freeSeats, recordData[locatorCode]?.optionalServices),
//     ]);

//     autoTable(doc, {
//       startY: currentY,
//       head: [["Flight", "Seat"]],
//       body: itineraryTable,
//       theme: "grid",
//       styles: { fontSize: 8, cellPadding: 2, textColor: [15, 23, 42] },
//       headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 8 },
//       margin: { left: margin + 10, right: margin + 10 },
//       tableWidth: pageWidth - 4 * margin,
//     });
//     currentY = doc.lastAutoTable.finalY + 10;

//     // Flight Schedule Section
//     doc.setFillColor(241, 245, 249); // bg-white
//     doc.roundedRect(margin, currentY, pageWidth - 2 * margin, segments.length * 20 + 30, 5, 5, 'F');
//     doc.setFillColor(167, 243, 208); // bg-emerald-100
//     doc.circle(margin + 10, currentY + 15, 10, 'F');
//     doc.setFontSize(14);
//     doc.setTextColor(15, 23, 42);
//     doc.text("Flight Schedule", margin + 30, currentY + 18);
//     currentY += 25;

//     const scheduleTable = segments.map(segment => [
//       `${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"}`,
//       segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A",
//       segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A",
//       `${segment?.TravelTime || "N/A"} min`,
//       segment?.CabinClass || "N/A",
//     ]);

//     autoTable(doc, {
//       startY: currentY,
//       head: [["Flight", "Departure", "Arrival", "Duration", "Class"]],
//       body: scheduleTable,
//       theme: "grid",
//       styles: { fontSize: 7, cellPadding: 2, textColor: [15, 23, 42] },
//       headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 7 },
//       margin: { left: margin + 10, right: margin + 10 },
//       tableWidth: pageWidth - 4 * margin,
//     });
//     currentY = doc.lastAutoTable.finalY + 10;

//     // Pricing Details Section
//     doc.setFillColor(204, 251, 241); // bg-emerald-50
//     doc.roundedRect(margin, currentY, pageWidth - 2 * margin, 60, 5, 5,'F');
//     doc.setFillColor(167, 243, 208); // bg-emerald-100
//     doc.circle(margin + 10, currentY + 15, 10, 'F');
//     doc.setFontSize(14);
//     doc.setTextColor(15, 23, 42);
//     doc.text("Pricing Details", margin + 30, currentY + 18);
//     currentY += 25;

//     let totalBase = 0;
//     let totalTaxes = 0;
//     let totalAmount = 0;
//     airReservations.forEach(reservation => {
//       const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"]) ? reservation["air:AirPricingInfo"] : [reservation["air:AirPricingInfo"]];
//       pricingInfos.forEach(pricing => {
//         totalBase += parseFloat(pricing?.BasePrice?.replace("INR", "") || 0);
//         totalTaxes += parseFloat(pricing?.Taxes?.replace("INR", "") || 0);
//         totalAmount += parseFloat(pricing?.TotalPrice?.replace("INR", "") || 0);
//       });
//     });

//     const pricingTable = [
//       ["Base Price", `INR${totalBase.toFixed(2)}`],
//       ["Taxes & Fees", `INR${totalTaxes.toFixed(2)}`],
//       ["Total Amount", `INR${totalAmount.toFixed(2)}`]
//     ];

//     autoTable(doc, {
//       startY: currentY,
//       head: [["Description", "Amount"]],
//       body: pricingTable,
//       theme: "grid",
//       styles: { fontSize: 8, cellPadding: 2, textColor: [15, 23, 42] },
//       headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255], fontSize: 8 },
//       margin: { left: margin + 10, right: margin + 10 },
//       tableWidth: pageWidth - 4 * margin,
//     });
//     currentY = doc.lastAutoTable.finalY + 10;

//     // Additional Services Section (Conditional)
//     if (optionalServices.length > 0) {
//       doc.setFillColor(241, 245, 249); // bg-white
//       doc.roundedRect(margin, currentY, pageWidth - 2 * margin, optionalServices.length * 20 + 30, 5, 5, 'F');
//       doc.setFillColor(221, 214, 254); // bg-purple-100
//       doc.circle(margin + 10, currentY + 15, 10, 'F');
//       doc.setFontSize(14);
//       doc.setTextColor(15, 23, 42);
//       doc.text("Additional Services", margin + 30, currentY + 18);
//       currentY += 25;

//       const servicesTable = optionalServices.map(service => [
//         service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A",
//         service?.TotalPrice || "N/A"
//       ]);
//       servicesTable.push(["Total Services", optionalServiceTotal?.TotalPrice || "N/A"]);

//       autoTable(doc, {
//         startY: currentY,
//         head: [["Service", "Price"]],
//         body: servicesTable,
//         theme: "grid",
//         styles: { fontSize: 7, cellPadding: 2, textColor: [15, 23, 42] },
//         headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 7 },
//         margin: { left: margin + 10, right: margin + 10 },
//         tableWidth: pageWidth - 4 * margin,
//       });
//     }

//     // Save the PDF
//     doc.save(`pnr_confirmation_${locatorCode || "unknown"}.pdf`);
//   };

//   const handlePrintTicket = () => {
//     window.print()
//   }

//   const handleShareItinerary = async (travelers, segments, locatorCode) => {
//     const passengersText = travelers.map(traveler => {
//       return `Passenger: ${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}\nContact: ${traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"}\nEmail: ${traveler?.["common_v52_0:Email"]?.EmailID || "N/A"}`
//     }).join("\n\n");

//     const itineraryText = segments
//       .map(
//         segment =>
//           `Flight: ${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"} (${segment?.Origin || "N/A"} → ${segment?.Destination || "N/A"})\nDeparture: ${
//             segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A"
//           }\nArrival: ${
//             segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A"
//           }\nSeat: ${getSeatForSegment(segment?.Key, recordData[locatorCode]?.freeSeats, recordData[locatorCode]?.optionalServices)}`
//       )
//       .join("\n\n")

//     const shareText = `PNR Confirmation\nPNR: ${locatorCode || "N/A"}\n${passengersText}\n${itineraryText}\nTotal Price: N/A`

//     if (navigator.share) {
//       try {
//         await navigator.share({
//           title: "PNR Confirmation",
//           text: shareText
//         })
//       } catch (error) {
//         console.error("Error sharing itinerary:", error)
//       }
//     } else {
//       navigator.clipboard.writeText(shareText)
//       setSuccessMessage("PNR details copied to clipboard!")
//       setTimeout(() => setSuccessMessage(""), 3000)
//     }
//   }

//   const handleAirCancelTicketingReq = async (locatorCode) => {
//     if (recordData[locatorCode]?.isCancelled) return
//     setRecordData(prev => ({
//       ...prev,
//       [locatorCode]: { ...prev[locatorCode], isCancelling: true }
//     }))

//     try {
//       const requestData = {
//         universalLocatorCode: locatorCode,
//         traceId: traceId
//       }
      
//       console.log("Request data ",requestData)
//       const response = await AirCancelTicketingReq(requestData)
//       setRecordData(prev => ({
//         ...prev,
//         [locatorCode]: { ...prev[locatorCode], isCancelled: true, isCancelling: false }
//       }))
//       setSuccessMessage(`PNR ${locatorCode} cancelled successfully!`)
//       setTimeout(() => setSuccessMessage(""), 3000)
//     } catch (error) {
//       console.error("Error cancelling PNR:", error)
//       const isAlreadyCancelled =
//         error?.response?.status === 400 &&
//         error?.response?.data?.error?.includes(`Universal Record ${locatorCode} has already been cancelled`)
//       if (isAlreadyCancelled) {
//         setRecordData(prev => ({
//           ...prev,
//           [locatorCode]: { ...prev[locatorCode], isCancelled: true, isCancelling: false }
//         }))
//         setSuccessMessage(`PNR ${locatorCode} was already cancelled.`)
//       } else {
//         setSuccessMessage(`Failed to cancel PNR ${locatorCode}. Please try again.`)
//       }
//       setTimeout(() => setSuccessMessage(""), 3000)
//     }
//   }

//   const getAirlineLogo = (carrier) => {
//     return `https://pics.avs.io/al_square/120/120/${carrier}.png`
//   }

//   const handleAirTicketing = async (locatorCode) => {
//     setIsGenerating(prev => ({ ...prev, [locatorCode]: true }))

//     try {
//       const requestData = {
//         locatorCode: locatorCode,
//         traceId: traceId
//       }

//       console.log("Air ticketing request:", requestData)

//       const response = await AirTicketingReq(requestData)
//       console.log("Air ticketing response:", response)

//       const airEtrs = response?.data?.AirTicketingRsp?.["air:ETR"]
//       const etrs = Array.isArray(airEtrs) ? airEtrs : airEtrs ? [airEtrs] : []

//       if (etrs.length === 0) {
//         console.warn("No ETRs found in response for locator:", locatorCode)
//         setSuccessMessage(`No tickets found for PNR ${locatorCode}.`)
//         setTimeout(() => setSuccessMessage(""), 3000)
//         return
//       }

//       const allTickets = []

//       for (const etr of etrs) {
//         const tickets = Array.isArray(etr?.["air:Ticket"])
//           ? etr["air:Ticket"]
//           : etr?.["air:Ticket"]
//             ? [etr["air:Ticket"]]
//             : []

//         if (tickets.length === 0) {
//           console.warn("No tickets found in ETR:", etr)
//           continue
//         }

//         for (const ticket of tickets) {
//           if (ticket?.TicketNumber) {
//             allTickets.push(ticket.TicketNumber)
//           } else {
//             console.warn("Invalid ticket structure or missing TicketNumber:", ticket)
//           }
//         }
//       }

//       if (allTickets.length > 0) {
//         setTickets(prev => ({ ...prev, [locatorCode]: allTickets }))
//         setSuccessMessage(`Air ticketing completed for PNR ${locatorCode}! Ticket numbers: ${allTickets.join(", ")}`)
//       } else {
//         setSuccessMessage(`No valid tickets found for PNR ${locatorCode}.`)
//       }
//       setTimeout(() => setSuccessMessage(""), 3000)
//     } catch (error) {
//       console.error("Error in air ticketing:", error)
//       setSuccessMessage(`Air ticketing failed for PNR ${locatorCode}: ${error.message || "Unknown error"}`)
//       setTimeout(() => setSuccessMessage(""), 3000)
//     } finally {
//       setIsGenerating(prev => ({ ...prev, [locatorCode]: false }))
//     }
//   }

//   const handleMarkupChange = (locatorCode, category, value) => {
//     // Remove non-numeric characters except decimal point
//     const cleanValue = value.replace(/[^0-9.]/g, '')
//     // Ensure only one decimal point
//     const parts = cleanValue.split('.')
//     const formattedValue = parts.length > 1 ? `${parts[0]}.${parts.slice(1).join('')}` : cleanValue
    
//     // Convert to number and validate
//     const numValue = Number.parseFloat(formattedValue) || 0
    
//     setMarkupData(prev => ({
//       ...prev,
//       [locatorCode]: {
//         ...prev[locatorCode] || {},
//         [category]: numValue
//       }
//     }))
//   }

//   const handleSaveMarkup = async (locatorCode) => {
//     setIsLoading(true)
//     try {
//       const data = recordData[locatorCode]
//       const bookingTravelers = data.bookingTravelers
//       const optionalServices = data.optionalServices
//       const airReservations = data.airReservations
//       let allAssigned = true

//       bookingTravelers.forEach(traveler => {
//         const category = `flight_${traveler.Key}`
//         const pricingInfo = airReservations.reduce((found, res) => {
//           const pricingInfos = Array.isArray(res["air:AirPricingInfo"]) ? res["air:AirPricingInfo"] : [res["air:AirPricingInfo"]];
//           return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === traveler.TravelerType)
//         }, null)
//         const base = parseFloat(pricingInfo?.TotalPrice.replace("INR", "") || 0)
//         const sell = markupData[locatorCode]?.[category] ?? base
//         if (sell < base) {
//           allAssigned = false
//           setError(`Sell price for ${traveler["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler["common_v52_0:BookingTravelerName"]?.Last || ""} must be at least ₹${base.toLocaleString()}`)
//         }
//       })

//       optionalServices.forEach(service => {
//         const category = `optional_${service.Key}`
//         const base = parseFloat(service.TotalPrice.replace("INR", "") || 0)
//         const sell = markupData[locatorCode]?.[category] ?? base
//         if (sell < base) {
//           allAssigned = false
//           setError(`Sell price for ${service["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "Additional Service"} must be at least ₹${base.toLocaleString()}`)
//         }
//       })

//       if (!allAssigned) {
//         setTimeout(() => setError(""), 5000)
//         return
//       }

//       console.log("Saving markup data:", markupData[locatorCode])
//       setSuccessMessage("Markup saved successfully!")
//       setIsMarkupSaved(prev => ({ ...prev, [locatorCode]: true }))
//       setTimeout(() => setSuccessMessage(""), 3000)
//     } catch (err) {
//       setError("Failed to save markup")
//       setTimeout(() => setError(""), 5000)
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   // Format price for display
//   const formatPrice = (price) => {
//     if (typeof price === "string") {
//       return Number.parseFloat(price.replace(/[^\d.]/g, "") || 0).toLocaleString()
//     }
//     return Number.parseFloat(price || 0).toLocaleString()
//   }

//   const MarkupInput = ({ label, category, baseAmount, icon: Icon, locatorCode }) => {
//     const [inputError, setInputError] = useState("")
    
//     const handleInputChange = (e) => {
//       const value = e.target.value
//       const numValue = Number.parseFloat(value.replace(/[^0-9.]/g, "")) || 0
      
//       if (numValue < baseAmount) {
//         setInputError(`Sell price must be at least ₹${baseAmount.toLocaleString()}`)
//       } else {
//         setInputError("")
//       }
      
//       handleMarkupChange(locatorCode, category, value)
//     }

//     return (
//       <div className="bg-white rounded-lg p-4 border border-gray-200">
//         <div className="flex items-center justify-between mb-3">
//           <div className="flex items-center">
//             <Icon className="w-5 h-5 text-blue-600 mr-2" />
//             <span className="font-medium text-gray-800">{label}</span>
//           </div>
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
//           <div>
//             <label className="block text-xs font-medium text-gray-700 mb-1">Purchase Price</label>
//             <div className="px-3 py-2 bg-blue-50 border border-blue-200 rounded-md text-sm font-medium text-blue-700">
//               ₹{baseAmount.toLocaleString()}
//             </div>
//           </div>

//           <div>
//             <label className="block text-xs font-medium text-gray-700 mb-1">Sell Price</label>
//             <div className="relative">
//               <input
//                 type="number"
//                 min={baseAmount}
//                 step="0.01"
//                 value={markupData[locatorCode]?.[category] ?? ''}
//                 placeholder={baseAmount.toLocaleString()}
//                 onChange={handleInputChange}
//                 className={`w-full px-3 py-2 border ${inputError ? 'border-red-500' : 'border-gray-300'} rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500`}
//               />
//               {inputError && (
//                 <div className="absolute -bottom-6 text-xs text-red-500">{inputError}</div>
//               )}
//             </div>
//           </div>

//           <div>
//             <label className="block text-xs font-medium text-gray-700 mb-1">Urbane Charges</label>
//             <div className="px-3 py-2 bg-green-50 border border-green-200 rounded-md text-sm font-medium text-green-700">
//               ₹{calculateMarkup(baseAmount, markupData[locatorCode]?.[category] ?? baseAmount).toLocaleString()}
//             </div>
//           </div>
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 pt-16 print:bg-white">
//       {successMessage && (
//         <div className="fixed top-4 right-4 bg-emerald-500 text-white px-6 py-3 rounded-xl shadow-lg animate-fade-in z-50 flex items-center gap-2">
//           <CheckCircle2 className="w-5 h-5" />
//           {successMessage}
//         </div>
//       )}
//       {error && (
//         <div className="fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-xl shadow-lg animate-fade-in z-50 flex items-center gap-2">
//           <AlertTriangle className="w-5 h-5" />
//           {error}
//         </div>
//       )}

//       <div className="container mx-auto px-4 py-8">
//         <div className="max-w-6xl mx-auto">
//           <div className="text-center mb-12">
//             <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-100 rounded-full mb-6">
//               <CheckCircle2 className="w-12 h-12 text-emerald-600" />
//             </div>
//             <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">Booking Confirmed!</h1>
//             <p className="text-xl text-slate-600 max-w-2xl mx-auto">
//               Your flight reservation has been successfully processed.
//               {universalRecords.reduce((acc, record) => acc + (recordData[record?.LocatorCode]?.bookingTravelers?.length || 0), 0)} traveler(s) confirmed.
//             </p>
//           </div>

//           {universalRecords.map((record, recordIndex) => {
//             const locatorCode = record?.LocatorCode
//             const data = recordData[locatorCode] || {}
//             const { airReservations = [], bookingTravelers = [], airlinepnr = "N/A", formOfPayment = null, optionalServices = [], optionalServiceTotal = null, isCancelled = false, isCancelling = false } = data
//             const gdspnr = record?.["universal:ProviderReservationInfo"]?.LocatorCode || "N/A"
//             const segments = airReservations.reduce((acc, reservation) => {
//               const reservationSegments = Array.isArray(reservation?.["air:AirSegment"])
//                 ? reservation["air:AirSegment"]
//                 : reservation?.["air:AirSegment"]
//                   ? [reservation["air:AirSegment"]]
//                   : []
//               return [...acc, ...reservationSegments]
//             }, [])
//             const airReservationLocatorCode = airReservations[0]?.LocatorCode || ''

//             return (
//               <div
//                 key={recordIndex}
//                 className="bg-white rounded-3xl shadow-xl mb-8 overflow-hidden border border-slate-200 print:shadow-none print:border-none print:mb-4"
//               >
//                 <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white">
//                   <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
//                     <div className="flex items-center gap-4">
//                       <img src={urbaneLogo || "/placeholder.svg"} alt="Urbane Logo" className="h-12 w-auto" />
//                       <div>
//                         <h2 className="text-2xl font-bold">Flight Confirmation</h2>
//                         <p className="text-blue-100">Booking Reference</p>
//                       </div>
//                     </div>
//                     <div className="text-right">
//                       <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
//                         <p className="text-sm text-blue-100 mb-1">GDS PNR</p>
//                         <p className="text-xl font-bold">{gdspnr}</p>
//                         <p className="text-sm text-blue-100 mb-1 mt-2">Airline PNR</p>
//                         <p className="text-lg font-semibold">{airlinepnr}</p>
//                       </div>
//                     </div>
//                   </div>
//                 </div>

//                 {tickets[locatorCode]?.length > 0 && (
//                   <div className="bg-gradient-to-r from-blue-300 to-indigo-400 text-white px-8 py-2">
//                     <div className="flex flex-col justify-between items-end">
//                       <div className="flex items-center">
//                         <div>
//                           <h2 className="text-2xl font-bold">Ticket Number</h2>
//                           {tickets[locatorCode].map((ticket, index) => (
//                             <p key={index} className="text-blue-100">
//                               {ticket}
//                             </p>
//                           ))}
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 )}

//                 <div className="p-8 space-y-8">
//                   <div className="space-y-6">
//                     {bookingTravelers.map((traveler, travelerIndex) => {
//                       const travelerType = traveler?.TravelerType || "ADT"
//                       const pricingInfo = airReservations.reduce((found, reservation) => {
//                         const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
//                           ? reservation["air:AirPricingInfo"]
//                           : reservation?.["air:AirPricingInfo"]
//                             ? [reservation["air:AirPricingInfo"]]
//                             : []
//                         return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === travelerType)
//                       }, null)
//                       const basePrice = parseFloat(pricingInfo?.BasePrice?.replace("INR", "") || 0)
//                       const taxes = parseFloat(pricingInfo?.Taxes?.replace("INR", "") || 0)
//                       const totalPrice = parseFloat(pricingInfo?.TotalPrice?.replace("INR", "") || 0)
//                       const flightCategory = `flight_${traveler.Key}`
//                       const flightSell = markupData[locatorCode]?.[flightCategory] ?? totalPrice

//                       return (
//                         <div key={travelerIndex} className="bg-slate-50 rounded-2xl p-6">
//                           <div className="flex items-center gap-3 mb-6">
//                             <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
//                               <User className="w-5 h-5 text-blue-600" />
//                             </div>
//                             <h3 className="text-2xl font-bold text-slate-800">Passenger Information</h3>
//                           </div>

//                           <div className="grid md:grid-cols-2 gap-6">
//                             <div className="space-y-4">
//                               <div className="flex items-center gap-3">
//                                 <User className="w-5 h-5 text-slate-500" />
//                                 <div>
//                                   <p className="text-sm text-slate-500">Full Name</p>
//                                   <p className="font-semibold text-slate-800">
//                                     {traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""}{" "}
//                                     {traveler?.["common_v52_0:BookingTravelerName"]?.First || ""}{" "}
//                                     {traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}
//                                   </p>
//                                 </div>
//                               </div>

//                               <div className="flex items-center gap-3">
//                                 <Phone className="w-5 h-5 text-slate-500" />
//                                 <div>
//                                   <p className="text-sm text-slate-500">Contact Number</p>
//                                   <p className="font-semibold text-slate-800">
//                                     {traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"}
//                                   </p>
//                                 </div>
//                               </div>
//                             </div>

//                             <div className="space-y-4">
//                               <div className="flex items-center gap-3">
//                                 <Mail className="w-5 h-5 text-slate-500" />
//                                 <div>
//                                   <p className="text-sm text-slate-500">Email Address</p>
//                                   <p className="font-semibold text-slate-800">
//                                     {traveler?.["common_v52_0:Email"]?.EmailID || "N/A"}
//                                   </p>
//                                 </div>
//                               </div>

//                               <div className="flex items-center gap-3">
//                                 <CreditCard className="w-5 h-5 text-slate-500" />
//                                 <div>
//                                   <p className="text-sm text-slate-500">Passenger Type</p>
//                                   <p className="font-semibold text-slate-800">{traveler?.TravelerType || "N/A"}</p>
//                                 </div>
//                               </div>
//                             </div>
//                           </div>

//                           <div className="mt-8 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-6 border border-emerald-200">
//                             <div className="flex items-center gap-3 mb-6">
//                               <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
//                                 <CreditCard className="w-5 h-5 text-emerald-600" />
//                               </div>
//                               <h3 className="text-2xl font-bold text-slate-800">Pricing Details</h3>
//                             </div>
//                             <div className="grid md:grid-cols-4 gap-6">
//                               <div className="bg-white rounded-xl p-4 border border-emerald-200">
//                                 <p className="text-sm text-slate-500 mb-1">Base Price</p>
//                                 <p className="text-xl font-bold text-slate-800">
//                                   INR{basePrice.toFixed(2)}
//                                 </p>
//                               </div>
//                               <div className="bg-white rounded-xl p-4 border border-emerald-200">
//                                 <p className="text-sm text-slate-500 mb-1">Taxes & Fees</p>
//                                 <p className="text-xl font-bold text-slate-800">
//                                   INR{taxes.toFixed(2)}
//                                 </p>
//                               </div>
//                               <div className="bg-white rounded-xl p-4 border border-emerald-200">
//                                 <p className="text-sm text-slate-500 mb-1">Total Purchase</p>
//                                 <p className="text-2xl font-bold text-emerald-600">
//                                   INR{totalPrice.toFixed(2)}
//                                 </p>
//                               </div>
//                               <div className="bg-white rounded-xl p-4 border border-emerald-200">
//                                 <p className="text-sm text-slate-500 mb-1">Total Sell</p>
//                                 <p className="text-2xl font-bold text-emerald-600">
//                                   INR{flightSell.toFixed(2)}
//                                 </p>
//                               </div>
//                             </div>
//                           </div>
//                         </div>
//                       );
//                     })}
//                   </div>

//                   <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6 border border-purple-100">
//                     <h3 className="text-xl font-semibold text-gray-800 flex items-center mb-6">
//                       <div className="bg-purple-500 p-2 rounded-full mr-3">
//                         <Plus className="w-5 h-5 text-white" />
//                       </div>
//                       Add Charges
//                     </h3>

//                     <div className="space-y-4">
//                       {bookingTravelers.map((traveler, travelerIndex) => {
//                         const travelerType = traveler?.TravelerType || "ADT"
//                         const pricingInfo = airReservations.reduce((found, reservation) => {
//                           const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
//                             ? reservation["air:AirPricingInfo"]
//                             : reservation?.["air:AirPricingInfo"]
//                               ? [reservation["air:AirPricingInfo"]]
//                               : []
//                           return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === travelerType)
//                         }, null)
//                         const baseAmount = parseFloat(pricingInfo?.TotalPrice?.replace("INR", "") || 0)
//                         const category = `flight_${traveler.Key}`
//                         const label = `Flight Price for ${traveler["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler["common_v52_0:BookingTravelerName"]?.Last || ""}`

//                         return (
//                           <MarkupInput
//                             key={category}
//                             label={label}
//                             category={category}
//                             baseAmount={baseAmount}
//                             icon={Plane}
//                             locatorCode={locatorCode}
//                           />
//                         )
//                       })}

//                       {optionalServices.map((service, idx) => {
//                         const baseAmount = parseFloat(service.TotalPrice?.replace("INR", "") || 0)
//                         const label = service["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "Additional Service"
//                         const category = `optional_${service.Key || idx}` // Use Key if available, else index

//                         return (
//                           <MarkupInput
//                             key={category}
//                             label={label}
//                             category={category}
//                             baseAmount={baseAmount}
//                             icon={Gift}
//                             locatorCode={locatorCode}
//                           />
//                         )
//                       })}
//                     </div>

//                     <button
//                       onClick={() => handleSaveMarkup(locatorCode)}
//                       disabled={isLoading}
//                       className="w-full mt-4 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-medium py-3 rounded-lg transition duration-300 flex items-center justify-center"
//                     >
//                       <Save className="w-4 h-4 mr-2" />
//                       {isLoading ? "Saving..." : "Save Markup Settings"}
//                     </button>
//                   </div>

//                   <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-xl p-4 border border-yellow-200">
//                     <h3 className="font-semibold text-amber-800 flex items-center mb-3">
//                       <Award className="w-5 h-5 text-amber-600 mr-2" />
//                       Price Breakdown
//                     </h3>

//                     <div className="space-y-2">
//                       {bookingTravelers.map((traveler, travelerIndex) => {
//                         const travelerType = traveler?.TravelerType || "ADT"
//                         const pricingInfo = airReservations.reduce((found, reservation) => {
//                           const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
//                             ? reservation["air:AirPricingInfo"]
//                             : reservation?.["air:AirPricingInfo"]
//                               ? [reservation["air:AirPricingInfo"]]
//                               : []
//                           return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === travelerType)
//                         }, null)
//                         const base = parseFloat(pricingInfo?.TotalPrice?.replace("INR", "") || 0)
//                         const category = `flight_${traveler.Key}`
//                         const sell = markupData[locatorCode]?.[category] ?? base
//                         const markupAmount = calculateMarkup(base, sell)
//                         const label = `Flight Markup for ${traveler["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler["common_v52_0:BookingTravelerName"]?.Last || ""}`

//                         if (markupAmount > 0) {
//                           return (
//                             <div key={travelerIndex} className="flex justify-between items-center text-sm">
//                               <span className="text-amber-700">{label}</span>
//                               <span className="font-semibold text-amber-800">₹{formatPrice(markupAmount)}</span>
//                             </div>
//                           )
//                         }
//                         return null
//                       })}

//                       {optionalServices.map((service, idx) => {
//                         const base = parseFloat(service.TotalPrice?.replace("INR", "") || 0)
//                         const label = service["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "Additional Service"
//                         const category = `optional_${service.Key || idx}`
//                         const sell = markupData[locatorCode]?.[category] ?? base
//                         const markupAmount = calculateMarkup(base, sell)

//                         if (markupAmount > 0) {
//                           return (
//                             <div key={idx} className="flex justify-between items-center text-sm">
//                               <span className="text-amber-700">{label} Markup</span>
//                               <span className="font-semibold text-amber-800">₹{formatPrice(markupAmount)}</span>
//                             </div>
//                           )
//                         }
//                         return null
//                       })}

//                       <div className="border-t border-amber-200 pt-2 mt-2">
//                         <div className="flex justify-between items-center">
//                           <span className="font-semibold text-amber-800">Total Markup</span>
//                           <span className="font-bold text-amber-900">₹{formatPrice(bookingTravelers.reduce((sum, traveler) => {
//                             const travelerType = traveler?.TravelerType || "ADT"
//                             const pricingInfo = airReservations.reduce((found, reservation) => {
//                               const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
//                                 ? reservation["air:AirPricingInfo"]
//                                 : reservation?.["air:AirPricingInfo"]
//                                   ? [reservation["air:AirPricingInfo"]]
//                                   : []
//                               return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === travelerType)
//                             }, null)
//                             const base = parseFloat(pricingInfo?.TotalPrice?.replace("INR", "") || 0)
//                             const category = `flight_${traveler.Key}`
//                             const sell = markupData[locatorCode]?.[category] ?? base
//                             return sum + calculateMarkup(base, sell)
//                           }, 0) + optionalServices.reduce((sum, service) => {
//                             const base = parseFloat(service.TotalPrice?.replace("INR", "") || 0)
//                             const category = `optional_${service.Key || optionalServices.indexOf(service)}`
//                             const sell = markupData[locatorCode]?.[category] ?? base
//                             return sum + calculateMarkup(base, sell)
//                           }, 0))}</span>
//                         </div>
//                       </div>
//                     </div>
//                   </div>

//                   <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-xl p-4 border-2 border-orange-200">
//                     <div className="space-y-2">
//                       <div className="flex justify-between items-center">
//                         <div className="text-lg font-semibold text-gray-700">Subtotal (Purchase)</div>
//                         <div className="text-xl font-semibold text-gray-800">₹{formatPrice(bookingTravelers.reduce((sum, traveler) => {
//                           const travelerType = traveler?.TravelerType || "ADT"
//                           const pricingInfo = airReservations.reduce((found, reservation) => {
//                             const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
//                               ? reservation["air:AirPricingInfo"]
//                               : reservation?.["air:AirPricingInfo"]
//                                 ? [reservation["air:AirPricingInfo"]]
//                                 : []
//                             return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === travelerType)
//                           }, null)
//                           return sum + parseFloat(pricingInfo?.TotalPrice?.replace("INR", "") || 0)
//                         }, 0) + optionalServices.reduce((sum, service) => sum + parseFloat(service.TotalPrice?.replace("INR", "") || 0), 0))}</div>
//                       </div>

//                       <div className="flex justify-between items-center">
//                         <div className="text-lg font-semibold text-amber-700">Total Markup</div>
//                         <div className="text-xl font-semibold text-amber-800">₹{formatPrice(bookingTravelers.reduce((sum, traveler) => {
//                           const travelerType = traveler?.TravelerType || "ADT"
//                           const pricingInfo = airReservations.reduce((found, reservation) => {
//                             const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
//                               ? reservation["air:AirPricingInfo"]
//                               : reservation?.["air:AirPricingInfo"]
//                                 ? [reservation["air:AirPricingInfo"]]
//                                 : []
//                             return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === travelerType)
//                           }, null)
//                           const base = parseFloat(pricingInfo?.TotalPrice?.replace("INR", "") || 0)
//                           const category = `flight_${traveler.Key}`
//                           const sell = markupData[locatorCode]?.[category] ?? base
//                           return sum + calculateMarkup(base, sell)
//                         }, 0) + optionalServices.reduce((sum, service) => {
//                           const base = parseFloat(service.TotalPrice?.replace("INR", "") || 0)
//                           const category = `optional_${service.Key || optionalServices.indexOf(service)}`
//                           const sell = markupData[locatorCode]?.[category] ?? base
//                           return sum + calculateMarkup(base, sell)
//                         }, 0))}</div>
//                       </div>

//                       <div className="border-t border-orange-200 pt-2">
//                         <div className="flex justify-between items-center">
//                           <div className="font-bold text-xl text-gray-800">Final Total (Sell)</div>
//                           <div className="text-3xl font-bold text-orange-600">₹{formatPrice(bookingTravelers.reduce((sum, traveler) => {
//                             const travelerType = traveler?.TravelerType || "ADT"
//                             const pricingInfo = airReservations.reduce((found, reservation) => {
//                               const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
//                                 ? reservation["air:AirPricingInfo"]
//                                 : reservation?.["air:AirPricingInfo"]
//                                   ? [reservation["air:AirPricingInfo"]]
//                                   : []
//                             return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === travelerType)
//                           }, null)
//                           const base = parseFloat(pricingInfo?.TotalPrice?.replace("INR", "") || 0)
//                           const category = `flight_${traveler.Key}`
//                           const sell = markupData[locatorCode]?.[category] ?? base
//                           return sum + sell
//                         }, 0) + optionalServices.reduce((sum, service) => {
//                           const category = `optional_${service.Key || optionalServices.indexOf(service)}`
//                           const sell = markupData[locatorCode]?.[category] ?? parseFloat(service.TotalPrice?.replace("INR", "") || 0)
//                           return sum + sell
//                         }, 0))}</div>
//                         </div>
//                       </div>
//                     </div>                                
//                   </div>                           

//                   <div>
//                     <div className="flex items-center gap-3 mb-6">
//                       <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
//                         <Plane className="w-5 h-5 text-indigo-600" />
//                       </div>
//                       <h3 className="text-2xl font-bold text-slate-800">Flight Itinerary</h3>
//                     </div>

//                     <div className="space-y-4">
//                       {segments.map((segment, segIndex) => (
//                         <div
//                           key={segIndex}
//                           className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100"
//                         >
//                           <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
//                             <div className="flex items-center gap-4">
//                               <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border-2 border-blue-200 overflow-hidden">
//                                 <img
//                                   src={
//                                     getAirlineLogo(segment?.Carrier) ||
//                                     "/placeholder.svg?height=40&width=40&text=" + (segment?.Carrier || "AL")
//                                   }
//                                   alt={`${segment?.Carrier}`}
//                                   className="object-contain"
//                                   onError={(e) => {
//                                     e.target.src =
//                                       "/placeholder.svg?height=40&width=40&text=" + (segment?.Carrier || "AL")
//                                   }}
//                                 />
//                               </div>
//                               <div>
//                                 <p className="text-lg font-bold text-slate-800">
//                                   {segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"}
//                                 </p>
//                                 <p className="text-slate-600">
//                                   {segment?.Origin || "N/A"} → {segment?.Destination || "N/A"}
//                                 </p>
//                               </div>
//                             </div>

//                             <div className="bg-white rounded-lg px-4 py-2 border border-blue-200">
//                               <p className="text-sm text-slate-500">Seat</p>
//                               <p className="font-semibold text-slate-800">
//                                 {getSeatForSegment(segment?.Key, data.freeSeats, data.optionalServices)}
//                               </p>
//                             </div>
//                           </div>
//                         </div>
//                       ))}
//                     </div>
//                   </div>

//                   <div>
//                     <div className="flex items-center gap-3 mb-6">
//                       <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
//                         <Clock className="w-5 h-5 text-emerald-600" />
//                       </div>
//                       <h3 className="text-2xl font-bold text-slate-800">Flight Schedule</h3>
//                     </div>

//                     <div className="overflow-x-auto">
//                       <table className="w-full bg-white rounded-xl border border-slate-200">
//                         <thead className="bg-slate-50">
//                           <tr>
//                             <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Flight</th>
//                             <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Departure</th>
//                             <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Arrival</th>
//                             <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Duration</th>
//                             <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Class</th>
//                           </tr>
//                         </thead>
//                         <tbody className="divide-y divide-slate-200">
//                           {segments.map((segment, segIndex) => (
//                             <tr key={segIndex} className="hover:bg-slate-50">
//                               <td className="px-6 py-4">
//                                 <div className="font-semibold text-slate-800">
//                                   {segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"}
//                                 </div>
//                               </td>
//                               <td className="px-6 py-4 text-slate-600">
//                                 {segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A"}
//                               </td>
//                               <td className="px-6 py-4 text-slate-600">
//                                 {segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A"}
//                               </td>
//                               <td className="px-6 py-4 text-slate-600">{segment?.TravelTime || "N/A"} min</td>
//                               <td className="px-6 py-4">
//                                 <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
//                                   {segment?.CabinClass || "N/A"}
//                                 </span>
//                               </td>
//                             </tr>
//                           ))}
//                         </tbody>
//                       </table>
//                     </div>
//                   </div>

//                   {optionalServices.length > 0 && (
//                     <div>
//                       <div className="flex items-center gap-3 mb-6">
//                         <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
//                           <CreditCard className="w-5 h-5 text-purple-600" />
//                         </div>
//                         <h3 className="text-2xl font-bold text-slate-800">Additional Services</h3>
//                       </div>

//                       <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
//                         <table className="w-full">
//                           <thead className="bg-slate-50">
//                             <tr>
//                               <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Service</th>
//                               <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">Purchase Price</th>
//                               <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">Sell Price</th>
//                             </tr>
//                           </thead>
//                           <tbody className="divide-y divide-slate-200">
//                             {optionalServices.map((service, idx) => {
//                               const base = parseFloat(service.TotalPrice?.replace("INR", "") || 0)
//                               const category = `optional_${service.Key || idx}`
//                               const sell = markupData[locatorCode]?.[category] ?? base
//                               return (
//                                 <tr key={idx} className="hover:bg-slate-50">
//                                   <td className="px-6 py-4 text-slate-800">
//                                     {service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A"}
//                                   </td>
//                                   <td className="px-6 py-4 text-right font-semibold text-slate-800">
//                                     {service?.TotalPrice || "N/A"}
//                                   </td>
//                                   <td className="px-6 py-4 text-right font-semibold text-slate-800">
//                                     INR{sell.toFixed(2)}
//                                   </td>
//                                 </tr>
//                               )
//                             })}
//                             <tr className="bg-slate-50 font-semibold">
//                               <td className="px-6 py-4 text-slate-800">Total Services</td>
//                               <td className="px-6 py-4 text-right text-slate-800">
//                                 {optionalServiceTotal?.TotalPrice || "N/A"}
//                               </td>
//                               <td className="px-6 py-4 text-right text-slate-800">
//                                 INR{optionalServices.reduce((sum, service) => {
//                                   const category = `optional_${service.Key || optionalServices.indexOf(service)}`
//                                   const sell = markupData[locatorCode]?.[category] ?? parseFloat(service.TotalPrice?.replace("INR", "") || 0)
//                                   return sum + sell
//                                 }, 0).toFixed(2)}
//                               </td>
//                             </tr>
//                           </tbody>
//                         </table>
//                       </div>
//                     </div>
//                   )}
//                 </div>

//                 <div className="bg-slate-50 p-6 print:hidden">
//                   <div className="flex flex-wrap gap-4 justify-center">
//                     <button
//                       onClick={() => generateFlightInvoicePDF(recordData, locatorCode, bookingTravelers, segments, gdspnr, airlinepnr, airReservations, optionalServices, optionalServiceTotal)}
//                       disabled={!isMarkupSaved[locatorCode]}
//                       className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!isMarkupSaved[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"}`}
//                     >
//                       <Download className="w-5 h-5" />
//                       Download PDF
//                     </button>

//                     <button
//                       onClick={handlePrintTicket}
//                       disabled={!isMarkupSaved[locatorCode]}
//                       className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!isMarkupSaved[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-slate-600 hover:bg-slate-700"}`}
//                     >
//                       <Printer className="w-5 h-5" />
//                       Print Ticket
//                     </button>

//                     <button
//                       onClick={() => handleShareItinerary(bookingTravelers, segments, locatorCode)}
//                       disabled={!isMarkupSaved[locatorCode]}
//                       className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!isMarkupSaved[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-emerald-600 hover:bg-emerald-700"}`}
//                     >
//                       <Share2 className="w-5 h-5" />
//                       Share Details
//                     </button>

//                     <button
//                       onClick={() => handleAirTicketing(locatorCode)}
//                       disabled={isGenerating[locatorCode] || !isMarkupSaved[locatorCode]}
//                       className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
//                         isGenerating[locatorCode] || !isMarkupSaved[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-purple-600 hover:bg-purple-700"
//                       }`}
//                     >
//                       {isGenerating[locatorCode] ? (
//                         <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
//                       ) : (
//                         <Plane className="w-5 h-5" />
//                       )}
//                       {isGenerating[locatorCode] ? "Generating..." : "Generate Ticket"}
//                     </button>

//                     <div className="relative group">
//                       <button
//                         onClick={() => handleAirCancelTicketingReq(locatorCode)}
//                         disabled={isCancelled || isCancelling || !isMarkupSaved[locatorCode]}
//                         className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
//                           isCancelled || isCancelling || !isMarkupSaved[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-red-600 hover:bg-red-700"
//                         }`}
//                       >
//                         {isCancelling ? (
//                           <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
//                         ) : (
//                           <XCircle className="w-5 h-5" />
//                         )}
//                         {isCancelling ? "Cancelling..." : "Cancel Booking"}
//                       </button>

//                       {isCancelled && (
//                         <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 hidden group-hover:block">
//                           <div className="bg-slate-800 text-white text-sm px-3 py-2 rounded-lg whitespace-nowrap">
//                             Booking already cancelled
//                             <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-800"></div>
//                           </div>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             )
//           })}
//           <div className="text-center mt-12 print:hidden">
//             <Link
//               to="/"
//               className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold text-lg transition-colors duration-200 group"
//             >
//               <MapPin className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
//               Return to Homepage
//             </Link>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }

// export default TicketingSuccess


// import { useLocation, Link } from "react-router-dom";
// import { CheckCircle2, Download, Printer, Share2, XCircle } from "lucide-react";
// import { useState, useEffect } from "react";
// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";
// import urbaneLogo from '../assets/logo.png';
// import { AirCancelTicketingReq } from "../api/api";

// const TicketingSuccess = () => {
//   const location = useLocation();
//   const { supplierLocatorCode, traceId } = location.state || {};
//   const [universalRecord, setUniversalRecord] = useState(null);
//   const [airReservations, setAirReservations] = useState([]);
//   const [bookingTravelers, setBookingTravelers] = useState([]);
//   const [formOfPayment, setFormOfPayment] = useState(null);
//   const [tickets, setTickets] = useState([]);
//   const [successMessage, setSuccessMessage] = useState("");
//   const [optionalServices, setOptionalServices] = useState([]);
//   const [optionalServiceTotal, setOptionalServiceTotal] = useState(null);
//   const [isCancelled, setIsCancelled] = useState(false);
//   const [isCancelling, setIsCancelling] = useState(false);

//   useEffect(() => {
//     const storedValue = sessionStorage.getItem("ticketResponse");      
//     if (storedValue) {
//       const response = JSON.parse(storedValue);
//       const universalRecordData = response.data?.['UniversalRecordRetrieveRsp']?.['universal:UniversalRecord'];
//       setUniversalRecord(universalRecordData);

//       // console.log(universalRecordData)

//       const airRes = Array.isArray(universalRecordData?.['air:AirReservation'])
//         ? universalRecordData['air:AirReservation']
//         : universalRecordData?.['air:AirReservation']
//           ? [universalRecordData['air:AirReservation']]
//           : [];
//       setAirReservations(airRes);

//       const travelers = Array.isArray(universalRecordData?.['common_v52_0:BookingTraveler'])
//         ? universalRecordData['common_v52_0:BookingTraveler']
//         : universalRecordData?.['common_v52_0:BookingTraveler']
//           ? [universalRecordData['common_v52_0:BookingTraveler']]
//           : [];
//       setBookingTravelers(travelers);

//       setFormOfPayment(universalRecordData?.['common_v52_0:FormOfPayment']);

//       const allOptionalServices = airRes.flatMap(reservation => {
//         const services = reservation?.['air:OptionalServices']?.['air:OptionalService'];
//         const total = reservation?.['air:OptionalServices']?.['air:OptionalServicesTotal'];
//         if (total) {
//           setOptionalServiceTotal(total);
//         }
//         if (services) {
//           return Array.isArray(services) ? services : [services];
//         }
//         return [];
//       });
//       setOptionalServices(allOptionalServices);

//       const collectedTickets = airRes.reduce((acc, reservation) => {
//         const ticketInfo = Array.isArray(reservation?.['air:DocumentInfo']?.['air:TicketInfo'])
//           ? reservation['air:DocumentInfo']['air:TicketInfo']
//           : reservation?.['air:DocumentInfo']?.['air:TicketInfo']
//             ? [reservation['air:DocumentInfo']['air:TicketInfo']]
//             : [];
//         return [...acc, ...ticketInfo];
//       }, []);
//       setTickets(collectedTickets);

//       const isTicketCancelled = response.data?.['UniversalRecordRetrieveRsp']?.['universal:UniversalRecord']?.Status === 'Cancelled';
//       setIsCancelled(isTicketCancelled);
//     } else {
//       console.error("ticketResponse not found in sessionStorage");
//     }
//   }, []);

//   const getSeatForSegment = (segmentKey) => {
//     const seatService = optionalServices.find(
//       (service) =>
//         service.Type === 'PreReservedSeatAssignment' &&
//         service?.['common_v52_0:ServiceData']?.AirSegmentRef === segmentKey
//     );
//     return seatService?.['common_v52_0:ServiceData']?.Data || 'Preferred Seats';
//   };

//   const handleDownloadInvoice = (ticket, traveler, segments, pricingInfo) => {
//     const doc = new jsPDF();
//     const imgWidth = 40;
//     const imgHeight = 20;
//     doc.addImage(urbaneLogo, "PNG", 10, 10, imgWidth, imgHeight);

//     doc.setFontSize(24);
//     doc.text("Urbane", 60, 20);
//     doc.setFontSize(12);
//     doc.text(`Invoice #${supplierLocatorCode || "N/A"}`, 180, 20, { align: "right" });

//     doc.setFontSize(16);
//     doc.text("Boarding Pass Invoice", 10, 40);

//     // Passenger Details
//     const travelerTable = [
//       ["Booking Reference", supplierLocatorCode || "N/A"],
//       ["Ticket Number", ticket?.Number || "N/A"],
//       ["Issue Date", ticket?.TicketIssueDate || "N/A"],
//       ["Passenger", traveler ? `${traveler?.['common_v52_0:BookingTravelerName']?.Prefix || ""} ${traveler?.['common_v52_0:BookingTravelerName']?.First || ""} ${traveler?.['common_v52_0:BookingTravelerName']?.Last || ""}` : "Unknown Traveler"],
//       ["Passenger Type", pricingInfo?.['air:PassengerType']?.Code ? `${pricingInfo['air:PassengerType'].Code} (Age: ${pricingInfo['air:PassengerType'].Age || "N/A"})` : "N/A"],
//     ];

//     autoTable(doc, {
//       startY: 50,
//       head: [["Description", "Details"]],
//       body: travelerTable,
//       theme: "grid",
//       styles: { fontSize: 10, cellPadding: 3 },
//       headStyles: { fillColor: [255, 153, 0], textColor: [255, 255, 255] },
//     });

//     // Itinerary
//     doc.setFontSize(14);
//     doc.text("Itinerary", 10, doc.lastAutoTable.finalY + 10);

//     const itineraryTable = segments.map((segment) => [
//       `${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"} (${segment?.Origin || "N/A"} → ${segment?.Destination || "N/A"})`,
//       getSeatForSegment(segment?.Key),
//     ]);

//     autoTable(doc, {
//       startY: doc.lastAutoTable.finalY + 15,
//       head: [["Flight", "Seat"]],
//       body: itineraryTable,
//       theme: "grid",
//       styles: { fontSize: 9, cellPadding: 3 },
//       headStyles: { fillColor: [255, 153, 0], textColor: [255, 255, 255] },
//     });

//     // Flight Details
//     doc.setFontSize(14);
//     doc.text("Flight Details", 10, doc.lastAutoTable.finalY + 10);

//     const flightTable = segments.map((segment) => {
//       const sellMessages = Array.isArray(segment?.['common_v52_0:SellMessage'])
//         ? segment['common_v52_0:SellMessage']
//         : [segment?.['common_v52_0:SellMessage']].filter(Boolean);
//       return [
//         `${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"}`,
//         segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A",
//         segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A",
//         `${segment?.TravelTime || "N/A"} minutes`,
//         segment?.CabinClass || "N/A",
//         sellMessages[0] || "N/A",
//       ];
//     });

//     autoTable(doc, {
//       startY: doc.lastAutoTable.finalY + 15,
//       head: [["Flight", "Departure", "Arrival", "Duration", "Cabin", "Terminal"]],
//       body: flightTable,
//       theme: "grid",
//       styles: { fontSize: 9, cellPadding: 3 },
//       headStyles: { fillColor: [255, 153, 0], textColor: [255, 255, 255] },
//     });

//     // Pricing & Baggage
//     doc.setFontSize(14);
//     doc.text("Pricing & Baggage", 10, doc.lastAutoTable.finalY + 10);

//     const fareInfo = Array.isArray(pricingInfo?.['air:FareInfo'])
//       ? pricingInfo['air:FareInfo']
//       : pricingInfo?.['air:FareInfo']
//         ? [pricingInfo['air:FareInfo']]
//         : [];
//     const baggage = fareInfo.reduce((acc, fare) => {
//       const maxWeight = fare?.['air:BaggageAllowance']?.['air:MaxWeight'];
//       if (maxWeight?.Value) {
//         return acc + parseFloat(maxWeight.Value);
//       }
//       return acc;
//     }, 0);
//     const baggageUnit = fareInfo[0]?.['air:BaggageAllowance']?.['air:MaxWeight']?.Unit || "";

//     const pricingTable = [
//       ["Base Price", pricingInfo?.BasePrice || "N/A"],
//       ["Taxes", pricingInfo?.Taxes || "N/A"],
//       ["Total Price", pricingInfo?.TotalPrice || "N/A"],
//       ["Fare Basis", fareInfo[0]?.FareBasis || "N/A"],
//       ["Baggage", baggage > 0 ? `${baggage} ${baggageUnit}` : "N/A"],
//     ];

//     autoTable(doc, {
//       startY: doc.lastAutoTable.finalY + 15,
//       head: [["Description", "Details"]],
//       body: pricingTable,
//       theme: "grid",
//       styles: { fontSize: 10, cellPadding: 3 },
//       headStyles: { fillColor: [255, 153, 0], textColor: [255, 255, 255] },
//     });

//     // Optional Services
//     if (optionalServices.length > 0) {
//       doc.setFontSize(14);
//       doc.text("Optional Services", 10, doc.lastAutoTable.finalY + 10);

//       const optionalServicesTable = [
//         ...optionalServices.map((service) => [
//           service?.['common_v52_0:ServiceInfo']?.['common_v52_0:Description'] || "N/A",
//           service?.TotalPrice || "N/A",
//         ]),
//         ["Total", optionalServiceTotal?.TotalPrice || "N/A"],
//       ];

//       autoTable(doc, {
//         startY: doc.lastAutoTable.finalY + 15,
//         head: [["Service", "Price"]],
//         body: optionalServicesTable,
//         theme: "grid",
//         styles: { fontSize: 9, cellPadding: 3 },
//         headStyles: { fillColor: [255, 153, 0], textColor: [255, 255, 255] },
//         footStyles: { fillColor: [255, 153, 0], textColor: [255, 255, 255], fontStyle: "bold" },
//       });
//     }

//     const username = traveler?.['common_v52_0:BookingTravelerName']?.Last || "passenger";
//     doc.save(`invoice_${username}_${ticket?.Number || "unknown"}.pdf`);
//   };

//   const handlePrintTicket = () => {
//     window.print();
//   };

//   const handleShareItinerary = async (ticket, traveler, segments, pricingInfo) => {
//     const itineraryText = segments
//       .map(
//         (segment) =>
//           `Flight: ${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"} (${segment?.Origin || "N/A"} → ${segment?.Destination || "N/A"})\nDeparture: ${segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A"}\nArrival: ${segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A"}\nSeat: ${getSeatForSegment(segment?.Key)}`
//       )
//       .join("\n\n");

//     const shareText = `Flight Boarding Pass\nBooking Reference: ${supplierLocatorCode || "N/A"}\nPassenger: ${traveler ? `${traveler?.['common_v52_0:BookingTravelerName']?.Prefix || ""} ${traveler?.['common_v52_0:BookingTravelerName']?.First || ""} ${traveler?.['common_v52_0:BookingTravelerName']?.Last || ""}` : "Unknown Traveler"}\nTicket Number: ${ticket?.Number || "N/A"}\n${itineraryText}\nTotal Price: ${pricingInfo?.TotalPrice || "N/A"}`;

//     if (navigator.share) {
//       try {
//         await navigator.share({
//           title: "Flight Boarding Pass",
//           text: shareText,
//         });
//       } catch (error) {
//         console.error("Error sharing itinerary:", error);
//       }
//     } else {
//       navigator.clipboard.writeText(shareText);
//       setSuccessMessage("Boarding pass details copied to clipboard!");
//       setTimeout(() => setSuccessMessage(""), 3000);
//     }
//   };

//   const handleAirCancelTicketingReq = async () => {
//     if (isCancelled) return;

//     setIsCancelling(true);
//     try {
//       const requestData = {
//         universalLocatorCode: supplierLocatorCode,
//         traceId: traceId,
//       };

//       const response = await AirCancelTicketingReq(requestData);
//       setIsCancelled(true);
//       setSuccessMessage("Ticket cancelled successfully!");
//       setTimeout(() => setSuccessMessage(""), 3000);

//     } catch (error) {
//       console.error("Error cancelling ticket:", error);

//       const isAlreadyCancelled = error?.response?.status === 400 && error?.response?.data?.error?.includes(`Universal Record ${supplierLocatorCode} has already been cancelled`);

//       if (isAlreadyCancelled) {
//         setIsCancelled(true);
//         setSuccessMessage("Ticket was already cancelled.");
//       } else {
//         setSuccessMessage("Failed to cancel ticket. Please try again.");
//       }

//       setTimeout(() => setSuccessMessage(""), 3000);

//     } finally {
//       setIsCancelling(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-orange-50 pt-16 print:bg-white">
//       {successMessage && (
//         <div className="fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg animate-fade-in z-50">
//           {successMessage}
//         </div>
//       )}
//       <div className="container mx-auto px-4 py-12">
//         <div className="max-w-5xl mx-auto">
//           <div className="flex items-center justify-center mb-10">
//             <div className="bg-green-100 p-5 rounded-full animate-pulse">
//               <CheckCircle2 className="w-16 h-16 text-green-500" />
//             </div>
//           </div>
//           <h1 className="text-5xl font-extrabold text-center text-orange-500 mb-6">Booking Confirmed!</h1>
//           <p className="text-center text-gray-700 mb-10 text-xl font-medium">
//             Your flight has been booked successfully. {tickets.length} ticket(s) generated.
//           </p>

//           {universalRecord &&
//             tickets.map((ticket, ticketIndex) => {
//               const traveler = bookingTravelers.find((t) => t.Key === ticket.BookingTravelerRef);
//               const pricingInfo = Array.isArray(airReservations[0]?.['air:AirPricingInfo'])
//                 ? airReservations[0]['air:AirPricingInfo'].find((p) => p?.['air:BookingTravelerRef'] === ticket.BookingTravelerRef) || airReservations[0]['air:AirPricingInfo'][0]
//                 : airReservations[0]?.['air:AirPricingInfo'];
//               const segments = airReservations.reduce((acc, reservation) => {
//                 const reservationSegments = Array.isArray(reservation?.['air:AirSegment'])
//                   ? reservation['air:AirSegment']
//                   : reservation?.['air:AirSegment'] ? [reservation['air:AirSegment']] : [];
//                 return [...acc, ...reservationSegments];
//               }, []);

//               if (!traveler) {
//                 return (
//                   <div
//                     key={ticketIndex}
//                     className="bg-red-50 rounded-2xl shadow-lg mb-8 p-6 text-center border border-red-200 animate-fade-in"
//                   >
//                     <p className="text-red-600 font-semibold text-lg">Error: Traveler not found for ticket {ticket.Number}</p>
//                     <p className="text-gray-600">TravelerRef: {ticket.BookingTravelerRef}</p>
//                   </div>
//                 );
//               }

//               return (
//                 <div
//                   key={ticketIndex}
//                   className="bg-white rounded-2xl shadow-2xl mb-10 overflow-hidden border border-gray-100 print:shadow-none print:border-none print:mb-4 print:scale-100"
//                 >
//                   <div className="bg-orange-400 p-8 text-white">
//                     <div className="flex justify-between items-center">
//                       <img src={urbaneLogo} alt="Urbane Logo" className="h-16" />
//                       <div className="text-right">
//                         <p className="text-lg font-bold">BOARDING PASS</p>
//                         <p className="text-sm">Booking Ref: {supplierLocatorCode || "N/A"}</p>
//                         <p className="text-sm">Ticket: {ticket?.Number || "N/A"}</p>
//                       </div>
//                     </div>
//                   </div>
//                   <div className="p-8">
//                     <div className="mb-8">
//                       <h3 className="text-2xl font-bold text-gray-800 mb-4">Passenger Details</h3>
//                       <div className="overflow-x-auto">
//                         <table className="min-w-full bg-gray-50 rounded-lg">
//                           <thead className="bg-orange-400 text-white">
//                             <tr>
//                               <th className="py-3 px-4 text-left text-sm font-semibold">Field</th>
//                               <th className="py-3 px-4 text-left text-sm font-semibold">Details</th>
//                             </tr>
//                           </thead>
//                           <tbody className="text-gray-700">
//                             <tr className="border-b">
//                               <td className="py-3 px-4 font-medium">Name</td>
//                               <td className="py-3 px-4">
//                                 {traveler?.['common_v52_0:BookingTravelerName']?.Prefix || ""}{" "}
//                                 {traveler?.['common_v52_0:BookingTravelerName']?.First || ""}{" "}
//                                 {traveler?.['common_v52_0:BookingTravelerName']?.Last || ""}
//                               </td>
//                             </tr>
//                             <tr>
//                               <td className="py-3 px-4 font-medium">Ticket Number</td>
//                               <td className="py-3 px-4">{ticket?.Number || "N/A"}</td>
//                             </tr>
//                           </tbody>
//                         </table>
//                       </div>
//                     </div>
//                     <div className="mb-8">
//                       <h3 className="text-2xl font-bold text-gray-800 mb-4">Itinerary</h3>
//                       <div className="overflow-x-auto">
//                         <table className="min-w-full bg-gray-50 rounded-lg">
//                           <thead className="bg-orange-400 text-white">
//                             <tr>
//                               <th className="py-3 px-4 text-left text-sm font-semibold">Flight</th>
//                               <th className="py-3 px-4 text-left text-sm font-semibold">Seat</th>
//                             </tr>
//                           </thead>
//                           <tbody className="text-gray-700">
//                             {segments.map((segment, segIndex) => (
//                               <tr key={segIndex} className="border-b">
//                                 <td className="py-3 px-4">
//                                   {segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"} ({segment?.Origin || "N/A"} → {segment?.Destination || "N/A"})
//                                 </td>
//                                 <td className="py-3 px-4">{getSeatForSegment(segment?.Key)}</td>
//                               </tr>
//                             ))}
//                           </tbody>
//                         </table>
//                       </div>
//                     </div>
//                     <div className="mb-8">
//                       <h3 className="text-2xl font-bold text-gray-800 mb-4">Flight Details</h3>
//                       <div className="overflow-x-auto">
//                         <table className="min-w-full bg-gray-50 rounded-lg">
//                           <thead className="bg-orange-400 text-white">
//                             <tr>
//                               <th className="py-3 px-4 text-left text-sm font-semibold">Flight</th>
//                               <th className="py-3 px-4 text-left text-sm font-semibold">Departure</th>
//                               <th className="py-3 px-4 text-left text-sm font-semibold">Arrival</th>
//                               <th className="py-3 px-4 text-left text-sm font-semibold">Duration</th>
//                               <th className="py-3 px-4 text-left text-sm font-semibold">Cabin</th>
//                               <th className="py-3 px-4 text-left text-sm font-semibold">Terminal</th>
//                             </tr>
//                           </thead>
//                           <tbody className="text-gray-700">
//                             {segments.map((segment, segIndex) => {
//                               const sellMessages = Array.isArray(segment?.['common_v52_0:SellMessage'])
//                                 ? segment['common_v52_0:SellMessage']
//                                 : [segment?.['common_v52_0:SellMessage']].filter(Boolean);
//                               return (
//                                 <tr key={segIndex} className="border-b">
//                                   <td className="py-3 px-4">
//                                     {segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"}
//                                   </td>
//                                   <td className="py-3 px-4">
//                                     {segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A"}
//                                   </td>
//                                   <td className="py-3 px-4">
//                                     {segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A"}
//                                   </td>
//                                   <td className="py-3 px-4">{segment?.TravelTime || "N/A"} minutes</td>
//                                   <td className="py-3 px-4">{segment?.CabinClass || "N/A"}</td>
//                                   <td className="py-3 px-4">{sellMessages[0] || "N/A"}</td>
//                                 </tr>
//                               );
//                             })}
//                           </tbody>
//                         </table>
//                       </div>
//                     </div>
//                     <div className="mb-8">
//                       <h3 className="text-2xl font-bold text-gray-800 mb-4">Pricing & Baggage</h3>
//                       <div className="overflow-x-auto">
//                         <table className="min-w-full bg-gray-50 rounded-lg">
//                           <thead className="bg-orange-400 text-white">
//                             <tr>
//                               <th className="py-3 px-4 text-left text-sm font-semibold">Description</th>
//                               <th className="py-3 px-4 text-left text-sm font-semibold">Details</th>
//                             </tr>
//                           </thead>
//                           <tbody className="text-gray-700">
//                             <tr className="border-b">
//                               <td className="py-3 px-4 font-medium">Base Price</td>
//                               <td className="py-3 px-4">{pricingInfo?.BasePrice || "N/A"}</td>
//                             </tr>
//                             <tr className="border-b">
//                               <td className="py-3 px-4 font-medium">Taxes</td>
//                               <td className="py-3 px-4">{pricingInfo?.Taxes || "N/A"}</td>
//                             </tr>
//                             <tr className="border-b">
//                               <td className="py-3 px-4 font-medium">Total Price</td>
//                               <td className="py-3 px-4 font-semibold">{pricingInfo?.TotalPrice || "N/A"}</td>
//                             </tr>
//                             <tr className="border-b">
//                               <td className="py-3 px-4 font-medium">Baggage</td>
//                               <td className="py-3 px-4">
//                                 {(() => {
//                                   const fareInfos = Array.isArray(pricingInfo?.['air:FareInfo'])
//                                     ? pricingInfo['air:FareInfo']
//                                     : pricingInfo?.['air:FareInfo']
//                                       ? [pricingInfo['air:FareInfo']]
//                                       : [];
//                                   let totalBaggage = 0;
//                                   let unit = '';
//                                   fareInfos.forEach((fare) => {
//                                     const maxWeight = fare?.['air:BaggageAllowance']?.['air:MaxWeight'];
//                                     if (maxWeight?.Value) {
//                                       totalBaggage += parseFloat(maxWeight.Value);
//                                       unit = maxWeight.Unit || unit;
//                                     }
//                                   });
//                                   return totalBaggage > 0 ? `${totalBaggage} ${unit}` : 'N/A';
//                                 })()}
//                               </td>
//                             </tr>
//                           </tbody>
//                         </table>
//                       </div>
//                     </div>
//                     {optionalServices.length > 0 && (
//                       <div>
//                         <h3 className="text-2xl font-bold text-gray-800 mb-4">Optional Services</h3>
//                         <div className="overflow-x-auto">
//                           <table className="min-w-full bg-gray-50 rounded-lg">
//                             <thead className="bg-orange-400 text-white">
//                               <tr>
//                                 <th className="py-3 px-4 text-left text-sm font-semibold">Service</th>
//                                 <th className="py-3 px-4 text-left text-sm font-semibold">Price</th>
//                               </tr>
//                             </thead>
//                             <tbody className="text-gray-700">
//                               {optionalServices?.map((service, idx) => (
//                                 <tr key={idx} className="border-b">
//                                   <td className="py-3 px-4">
//                                     {service?.['common_v52_0:ServiceInfo']?.['common_v52_0:Description'] || "N/A"}
//                                   </td>
//                                   <td className="py-3 px-4">{service?.TotalPrice || "N/A"}</td>
//                                 </tr>
//                               ))}
//                               <tr className="border-b bg-orange-100 font-semibold">
//                                 <td className="py-3 px-4">Total</td>
//                                 <td className="py-3 px-4">{optionalServiceTotal?.TotalPrice || "N/A"}</td>
//                               </tr>
//                             </tbody>
//                           </table>
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                   <div className="bg-gray-100 p-6 flex flex-wrap gap-4 justify-center print:hidden">
//                     <button
//                       onClick={() => handleDownloadInvoice(ticket, traveler, segments, pricingInfo)}
//                       className="flex items-center px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-all transform hover:scale-105"
//                     >
//                       <Download className="w-5 h-5 mr-2" />
//                       Download
//                     </button>
//                     <button
//                       onClick={handlePrintTicket}
//                       className="flex items-center px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-all transform hover:scale-105"
//                     >
//                       <Printer className="w-5 h-5 mr-2" />
//                       Print
//                     </button>
//                     <button
//                       onClick={() => handleShareItinerary(ticket, traveler, segments, pricingInfo)}
//                       className="flex items-center px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all transform hover:scale-105"
//                     >
//                       <Share2 className="w-5 h-5 mr-2" />
//                       Share
//                     </button>
//                     <div className="relative group">
//                       <button
//                         onClick={handleAirCancelTicketingReq}
//                         disabled={isCancelled || isCancelling}
//                         className={`flex items-center px-6 py-3 text-white rounded-lg transition-all transform hover:scale-105 ${
//                           isCancelled || isCancelling ? 'bg-gray-400 cursor-not-allowed' : 'bg-red-500 hover:bg-red-600'
//                         }`}
//                       >
//                         {isCancelling ? (
//                           <svg className="animate-spin h-5 w-5 mr-2 text-white" viewBox="0 0 24 24">
//                             <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
//                             <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8h8a8 8 0 01-8 8 8 8 0 01-8-8z" />
//                           </svg>
//                         ) : (
//                           <XCircle className="w-5 h-5 mr-2" />
//                         )}
//                         {isCancelling ? "Cancelling..." : "Cancel"}
//                       </button>
//                       {isCancelled && (
//                         <span className="absolute bottom-full mb-2 hidden group-hover:block px-2 py-1 text-sm text-white bg-gray-800 rounded">
//                           Your ticket is already cancelled
//                         </span>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               );
//             })}

//           <div className="text-center mt-10 print:hidden">
//             <Link
//               to="/"
//               className="text-orange-600 hover:text-orange-500 font-semibold text-xl underline decoration-orange-500 transition-colors"
//             >
//               Return to Homepage
//             </Link>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default TicketingSuccess;
// "use client"

// import { useLocation, Link } from "react-router-dom"
// import {
//   CheckCircle2,
//   Download,
//   Printer,
//   Share2,
//   XCircle,
//   Plane,
//   Clock,
//   MapPin,
//   User,
//   Mail,
//   Phone,
//   CreditCard,
// } from "lucide-react"
// import { useState, useEffect } from "react"
// import jsPDF from "jspdf"
// import autoTable from "jspdf-autotable"
// import urbaneLogo from "../assets/logo.png"
// import { AirCancelTicketingReq, AirTicketingReq} from "../api/api"

// const TicketingSuccess = () => {
//   const location = useLocation()
//   const { supplierLocatorCode, traceId } = location.state || {}
//   const [universalRecord, setUniversalRecord] = useState(null)
//   const [airReservations, setAirReservations] = useState([])
//   const [bookingTravelers, setBookingTravelers] = useState([])
//   const [formOfPayment, setFormOfPayment] = useState(null)
//   const [successMessage, setSuccessMessage] = useState("")
//   const [optionalServices, setOptionalServices] = useState([])
//   const [optionalServiceTotal, setOptionalServiceTotal] = useState(null)
//   const [isCancelled, setIsCancelled] = useState(false)
//   const [isCancelling, setIsCancelling] = useState(false)
//   const [isGenerating, setIsGenerating] = useState(false)
//   const [gdspnr, setGdspnr] = useState()
//   const [airlinepnr, setAirlinepnr] = useState()
//   const [freeSeats, setFreeSeats] = useState()
//   const [tickets, setTickets] = useState([]);

//   useEffect(() => {
//     const storedValue = sessionStorage.getItem("ticketResponse")
//     const gdspnr = null
//     const airlinepnr = null
//     if (storedValue) {
//       const response = JSON.parse(storedValue)
//       console.log(response)

//       const responses = Array.isArray(response) ? response : [response]    
//       const universalRecordData = response.data?.["UniversalRecordRetrieveRsp"]?.["universal:UniversalRecord"]
//       setUniversalRecord(universalRecordData)
//       setGdspnr(universalRecordData?.["universal:ProviderReservationInfo"]?.LocatorCode)

//       const airRes = Array.isArray(universalRecordData?.["air:AirReservation"])
//         ? universalRecordData["air:AirReservation"]
//         : universalRecordData?.["air:AirReservation"]
//           ? [universalRecordData["air:AirReservation"]]
//           : []
//       setAirReservations(airRes)
//       console.log(airRes)
//       setAirlinepnr(airRes[0]?.["common_v52_0:SupplierLocator"]?.SupplierLocatorCode)

//       const travelers = Array.isArray(universalRecordData?.["common_v52_0:BookingTraveler"])
//         ? universalRecordData["common_v52_0:BookingTraveler"]
//         : universalRecordData?.["common_v52_0:BookingTraveler"]
//           ? [universalRecordData["common_v52_0:BookingTraveler"]]
//           : []
//       setBookingTravelers(travelers)
//       setFormOfPayment(universalRecordData?.["common_v52_0:FormOfPayment"])

//       if (universalRecordData?.["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"]) {
//         setFreeSeats(universalRecordData?.["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"])
//       }

//       const allOptionalServices = airRes.flatMap((reservation) => {
//         const services = reservation?.["air:OptionalServices"]?.["air:OptionalService"]
//         const total = reservation?.["air:OptionalServices"]?.["air:OptionalServicesTotal"]
//         if (total) {
//           setOptionalServiceTotal(total)
//         }
//         if (services) {
//           return Array.isArray(services) ? services : [services]
//         }
//         return []
//       })
//       setOptionalServices(allOptionalServices)

//       const isTicketCancelled = universalRecordData?.Status === "Cancelled"
//       setIsCancelled(isTicketCancelled)
//     } else {
//       console.error("ticketResponse not found in sessionStorage")
//     }
//   }, [])

//   const getSeatForSegment = (segmentKey) => {
//     const seatService = optionalServices.find(
//       (service) =>
//         service.Type === "PreReservedSeatAssignment" &&
//         service?.["common_v52_0:ServiceData"]?.AirSegmentRef === segmentKey,
//     )

//     let freeSeat = null
//     const free = Array.isArray(freeSeats) ? freeSeats : [freeSeats]
//     if (freeSeats) {
//       freeSeat = free.find((seat) => seat.SegmentRef === segmentKey)
//     }

//     const seatFromOptional = seatService?.["common_v52_0:ServiceData"]?.Data
//     const seatFromFree = freeSeat?.Seat || null
//     return seatFromOptional || seatFromFree || "Preferred Seats"
//   }

//   const handleDownloadInvoice = (traveler, segments) => {
//     const doc = new jsPDF()
//     const imgWidth = 40
//     const imgHeight = 20
//     doc.addImage(urbaneLogo, "PNG", 10, 10, imgWidth, imgHeight)
//     doc.setFontSize(24)
//     doc.text("Urbane", 60, 20)
//     doc.setFontSize(12)
//     doc.text(`Invoice #${supplierLocatorCode || "N/A"}`, 180, 20, { align: "right" })
//     doc.setFontSize(16)
//     doc.text("PNR Confirmation", 10, 40)

//     const travelerTable = [
//       ["PNR", supplierLocatorCode || "N/A"],
//       ["Issue Date", new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })],
//       [
//         "Passenger",
//         traveler
//           ? `${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${
//               traveler?.["common_v52_0:BookingTravelerName"]?.First || ""
//             } ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}`
//           : "Unknown Traveler",
//       ],
//       ["Passenger Type", traveler?.TravelerType || "N/A"],
//       ["Contact", traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"],
//       ["Email", traveler?.["common_v52_0:Email"]?.EmailID || "N/A"],
//     ]

//     autoTable(doc, {
//       startY: 50,
//       head: [["Description", "Details"]],
//       body: travelerTable,
//       theme: "grid",
//       styles: { fontSize: 10, cellPadding: 3 },
//       headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255] },
//     })

//     doc.setFontSize(14)
//     doc.text("Itinerary", 10, doc.lastAutoTable.finalY + 10)
//     const itineraryTable = segments.map((segment) => [
//       `${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"} (${segment?.Origin || "N/A"} → ${segment?.Destination || "N/A"})`,
//       getSeatForSegment(segment?.Key),
//     ])

//     autoTable(doc, {
//       startY: doc.lastAutoTable.finalY + 15,
//       head: [["Flight", "Seat"]],
//       body: itineraryTable,
//       theme: "grid",
//       styles: { fontSize: 9, cellPadding: 3 },
//       headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255] },
//     })

//     const username = traveler?.["common_v52_0:BookingTravelerName"]?.Last || "passenger"
//     doc.save(`pnr_confirmation_${username}_${supplierLocatorCode || "unknown"}.pdf`)
//   }

//   const handlePrintTicket = () => {
//     window.print()
//   }

//   const handleShareItinerary = async (traveler, segments) => {
//     const itineraryText = segments
//       .map(
//         (segment) =>
//           `Flight: ${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"} (${segment?.Origin || "N/A"} → ${segment?.Destination || "N/A"})\nDeparture: ${
//             segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A"
//           }\nArrival: ${
//             segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A"
//           }\nSeat: ${getSeatForSegment(segment?.Key)}`,
//       )
//       .join("\n\n")

//     const shareText = `PNR Confirmation\nPNR: ${supplierLocatorCode || "N/A"}\nPassenger: ${
//       traveler
//         ? `${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${
//             traveler?.["common_v52_0:BookingTravelerName"]?.First || ""
//           } ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}`
//         : "Unknown Traveler"
//     }\nContact: ${traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"}\nEmail: ${
//       traveler?.["common_v52_0:Email"]?.EmailID || "N/A"
//     }\n${itineraryText}\nTotal Price: N/A`

//     if (navigator.share) {
//       try {
//         await navigator.share({
//           title: "PNR Confirmation",
//           text: shareText,
//         })
//       } catch (error) {
//         console.error("Error sharing itinerary:", error)
//       }
//     } else {
//       navigator.clipboard.writeText(shareText)
//       setSuccessMessage("PNR details copied to clipboard!")
//       setTimeout(() => setSuccessMessage(""), 3000)
//     }
//   }

//   const handleAirCancelTicketingReq = async () => {
//     if (isCancelled) return
//     setIsCancelling(true)
//     try {
//       const requestData = {
//         universalLocatorCode: supplierLocatorCode,
//         traceId: traceId,
//       }
//       const response = await AirCancelTicketingReq(requestData)
//       setIsCancelled(true)
//       setSuccessMessage("PNR cancelled successfully!")
//       setTimeout(() => setSuccessMessage(""), 3000)
//     } catch (error) {
//       console.error("Error cancelling PNR:", error)
//       const isAlreadyCancelled =
//         error?.response?.status === 400 &&
//         error?.response?.data?.error?.includes(`Universal Record ${supplierLocatorCode} has already been cancelled`)
//       if (isAlreadyCancelled) {
//         setIsCancelled(true)
//         setSuccessMessage("PNR was already cancelled.")
//       } else {
//         setSuccessMessage("Failed to cancel PNR. Please try again.")
//       }
//       setTimeout(() => setSuccessMessage(""), 3000)
//     } finally {
//       setIsCancelling(false)
//     }
//   }

//   const getAirlineLogo = (carrier) => {
//     return `https://pics.avs.io/al_square/120/120/${carrier}.png`
//   }

//   const handleAirTicketing = async () => {
//     setIsGenerating(true);
//     const storedReservations = JSON.parse(sessionStorage.getItem("flight_reservations")) || [];
//     const allTickets = [];

//     try {
//       for (const reservation of storedReservations) {
//         if (!reservation?.reservationLocatorCode) {
//           console.warn("Missing reservationLocatorCode for reservation:", reservation);
//           continue; // Skip if reservationLocatorCode is missing
//         }

//         const requestData = {
//           locatorCode: reservation.reservationLocatorCode,
//           traceId: traceId,
//         };

//         console.log("Air ticketing request:", requestData);

//         const response = await AirTicketingReq(requestData);
//         console.log("Air ticketing response:", response);

//         // console.log(response?.data?.AirTicketingRsp?.["air:ETR"])
//         const airEtrs = response?.data?.AirTicketingRsp?.["air:ETR"]
//         // Validate response and extract ETRs
//         const etrs = Array.isArray(airEtrs)
//           ? airEtrs
//           : airEtrs
//             ? [airEtrs]
//             : [];

//             // console.log(etrs)

//             // console.log(etrs.length )
//         if (etrs.length === 0) {
//           console.warn("No ETRs found in response for locator:", reservation.reservationLocatorCode);
//           continue; // Skip if no ETRs found
//         }

//         for (const etr of etrs) {
//           // Extract tickets from ETR

//           // console.log(etr)
//           const tickets = Array.isArray(etr?.["air:Ticket"])
//             ? etr["air:Ticket"]
//             : etr?.["air:Ticket"]
//               ? [etr["air:Ticket"]]
//               : [];

//               // console.log(tickets)
//               // console.log(tickets.length)

//           if (tickets.length === 0) {
//             console.warn("No tickets found in ETR:", etr);
//             continue; // Skip if no tickets found
//           }

//           for (const ticket of tickets) {

//             // console.log(ticket)
//             if (ticket?.TicketNumber) {
//               allTickets.push(ticket.TicketNumber);
//             } else {
//               console.warn("Invalid ticket structure or missing TicketNumber:", ticket);
//             }
//           }
//         }
//       }

//       // console.log(allTickets)

//       // Update state with collected ticket numbers
//       if (allTickets.length > 0) {
//         setTickets(allTickets);
//         setSuccessMessage("Air ticketing completed successfully! Ticket numbers: " + allTickets.join(", "));
//       } else {
//         setSuccessMessage("No valid tickets found in the response.");
//       }
//     } catch (error) {
//       console.error("Error in air ticketing:", error);
//       setSuccessMessage("Air ticketing failed: " + (error.message || "Unknown error"));
//     } finally {
//       setIsGenerating(false);
//     }
//   };

//   // console.log(tickets)

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 pt-16 print:bg-white">
//       {/* Success Message Toast */}
//       {successMessage && (
//         <div className="fixed top-4 right-4 bg-emerald-500 text-white px-6 py-3 rounded-xl shadow-lg animate-fade-in z-50 flex items-center gap-2">
//           <CheckCircle2 className="w-5 h-5" />
//           {successMessage}
//         </div>
//       )}

//       <div className="container mx-auto px-4 py-8">
//         <div className="max-w-6xl mx-auto">
//           {/* Success Header */}
//           <div className="text-center mb-12">
//             <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-100 rounded-full mb-6">
//               <CheckCircle2 className="w-12 h-12 text-emerald-600" />
//             </div>
//             <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">Booking Confirmed!</h1>
//             <p className="text-xl text-slate-600 max-w-2xl mx-auto">
//               Your flight reservation has been successfully processed.
//               {bookingTravelers.length} traveler(s) confirmed.
//             </p>
//           </div>

//           {/* Main Content */}
//           {universalRecord &&
//             bookingTravelers.map((traveler, travelerIndex) => {
//               const segments = airReservations.reduce((acc, reservation) => {
//                 const reservationSegments = Array.isArray(reservation?.["air:AirSegment"])
//                   ? reservation["air:AirSegment"]
//                   : reservation?.["air:AirSegment"]
//                     ? [reservation["air:AirSegment"]]
//                     : []
//                 return [...acc, ...reservationSegments]
//               }, [])

//               return (
//                 <div
//                   key={travelerIndex}
//                   className="bg-white rounded-3xl shadow-xl mb-8 overflow-hidden border border-slate-200 print:shadow-none print:border-none print:mb-4"
//                 >
//                   {/* Header Section */}
//                   <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white">
//                     <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
//                       <div className="flex items-center gap-4">
//                         <img src={urbaneLogo || "/placeholder.svg"} alt="Urbane Logo" className="h-12 w-auto" />
//                         <div>
//                           <h2 className="text-2xl font-bold">Flight Confirmation</h2>
//                           <p className="text-blue-100">Booking Reference</p>
//                         </div>
//                       </div>
//                       <div className="text-right">
//                         <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
//                           <p className="text-sm text-blue-100 mb-1">GDS PNR</p>
//                           <p className="text-xl font-bold">{gdspnr || "N/A"}</p>
//                           <p className="text-sm text-blue-100 mb-1 mt-2">Airline PNR</p>
//                           <p className="text-lg font-semibold">{airlinepnr || "N/A"}</p>
//                         </div>
//                       </div>
//                     </div>
//                   </div>

//                    {tickets.length > 0 && (
//                       <div className="bg-gradient-to-r from-blue-300 to-indigo-400 text-white px-8 py-2">
//                         <div className="flex flex-col justify-between items-end ">
//                           <div className="flex items-center">
//                             <div>
//                               <h2 className="text-2xl font-bold">Ticket Number</h2>
//                               {tickets.map((ticket, index) => (
//                                 <p key={index} className="text-blue-100">
//                                   {ticket}
//                                 </p>
//                               ))}
//                             </div>
//                           </div>
//                         </div>
//                       </div>
//                     )}

//                   <div className="p-8 space-y-8">
//                     {/* Passenger Details */}
//                     <div className="bg-slate-50 rounded-2xl p-6">
//                       <div className="flex items-center gap-3 mb-6">
//                         <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
//                           <User className="w-5 h-5 text-blue-600" />
//                         </div>
//                         <h3 className="text-2xl font-bold text-slate-800">Passenger Information</h3>
//                       </div>

//                       <div className="grid md:grid-cols-2 gap-6">
//                         <div className="space-y-4">
//                           <div className="flex items-center gap-3">
//                             <User className="w-5 h-5 text-slate-500" />
//                             <div>
//                               <p className="text-sm text-slate-500">Full Name</p>
//                               <p className="font-semibold text-slate-800">
//                                 {traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""}{" "}
//                                 {traveler?.["common_v52_0:BookingTravelerName"]?.First || ""}{" "}
//                                 {traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}
//                               </p>
//                             </div>
//                           </div>

//                           <div className="flex items-center gap-3">
//                             <Phone className="w-5 h-5 text-slate-500" />
//                             <div>
//                               <p className="text-sm text-slate-500">Contact Number</p>
//                               <p className="font-semibold text-slate-800">
//                                 {traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"}
//                               </p>
//                             </div>
//                           </div>
//                         </div>

//                         <div className="space-y-4">
//                           <div className="flex items-center gap-3">
//                             <Mail className="w-5 h-5 text-slate-500" />
//                             <div>
//                               <p className="text-sm text-slate-500">Email Address</p>
//                               <p className="font-semibold text-slate-800">
//                                 {traveler?.["common_v52_0:Email"]?.EmailID || "N/A"}
//                               </p>
//                             </div>
//                           </div>

//                           <div className="flex items-center gap-3">
//                             <CreditCard className="w-5 h-5 text-slate-500" />
//                             <div>
//                               <p className="text-sm text-slate-500">Passenger Type</p>
//                               <p className="font-semibold text-slate-800">{traveler?.TravelerType || "N/A"}</p>
//                             </div>
//                           </div>
//                         </div>
//                       </div>
//                     </div>

//                     {/* Flight Itinerary */}
//                     <div>
//                       <div className="flex items-center gap-3 mb-6">
//                         <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
//                           <Plane className="w-5 h-5 text-indigo-600" />
//                         </div>
//                         <h3 className="text-2xl font-bold text-slate-800">Flight Itinerary</h3>
//                       </div>

//                       <div className="space-y-4">
//                         {segments.map((segment, segIndex) => (
//                           <div
//                             key={segIndex}
//                             className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100"
//                           >
//                             <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
//                               <div className="flex items-center gap-4">
//                                 <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border-2 border-blue-200 overflow-hidden">
//                                   <img
//                                     src={
//                                       getAirlineLogo(segment?.Carrier) ||
//                                       "/placeholder.svg?height=40&width=40&text=" + (segment?.Carrier || "AL")
//                                     }
//                                     alt={`${segment?.Carrier}`}
//                                     className="object-contain"
//                                     onError={(e) => {
//                                       e.target.src =
//                                         "/placeholder.svg?height=40&width=40&text=" + (segment?.Carrier) || (segment?.Carrier)
//                                     }}
//                                   />
//                                 </div>
//                                 <div>
//                                   <p className="text-lg font-bold text-slate-800">
//                                     {segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"}
//                                   </p>
//                                   <p className="text-slate-600">
//                                     {segment?.Origin || "N/A"} → {segment?.Destination || "N/A"}
//                                   </p>
//                                 </div>
//                               </div>

//                               <div className="bg-white rounded-lg px-4 py-2 border border-blue-200">
//                                 <p className="text-sm text-slate-500">Seat</p>
//                                 <p className="font-semibold text-slate-800">{getSeatForSegment(segment?.Key)}</p>
//                               </div>
//                             </div>
//                           </div>
//                         ))}
//                       </div>
//                     </div>

//                     {/* Flight Details */}
//                     <div>
//                       <div className="flex items-center gap-3 mb-6">
//                         <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
//                           <Clock className="w-5 h-5 text-emerald-600" />
//                         </div>
//                         <h3 className="text-2xl font-bold text-slate-800">Flight Schedule</h3>
//                       </div>

//                       <div className="overflow-x-auto">
//                         <table className="w-full bg-white rounded-xl border border-slate-200">
//                           <thead className="bg-slate-50">
//                             <tr>
//                               <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Flight</th>
//                               <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Departure</th>
//                               <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Arrival</th>
//                               <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Duration</th>
//                               <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Class</th>
//                             </tr>
//                           </thead>
//                           <tbody className="divide-y divide-slate-200">
//                             {segments.map((segment, segIndex) => (
//                               <tr key={segIndex} className="hover:bg-slate-50">
//                                 <td className="px-6 py-4">
//                                   <div className="font-semibold text-slate-800">
//                                     {segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"}
//                                   </div>
//                                 </td>
//                                 <td className="px-6 py-4 text-slate-600">
//                                   {segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A"}
//                                 </td>
//                                 <td className="px-6 py-4 text-slate-600">
//                                   {segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A"}
//                                 </td>
//                                 <td className="px-6 py-4 text-slate-600">{segment?.TravelTime || "N/A"} min</td>
//                                 <td className="px-6 py-4">
//                                   <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
//                                     {segment?.CabinClass || "N/A"}
//                                   </span>
//                                 </td>
//                               </tr>
//                             ))}
//                           </tbody>
//                         </table>
//                       </div>
//                     </div>

//                     {/* Pricing Information */}
//                     <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-6 border border-emerald-200">
//                       <div className="flex items-center gap-3 mb-6">
//                         <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
//                           <CreditCard className="w-5 h-5 text-emerald-600" />
//                         </div>
//                         <h3 className="text-2xl font-bold text-slate-800">Pricing Details</h3>
//                       </div>

//                       <div className="grid md:grid-cols-3 gap-6">
//                         <div className="bg-white rounded-xl p-4 border border-emerald-200">
//                           <p className="text-sm text-slate-500 mb-1">Base Price</p>
//                           <p className="text-xl font-bold text-slate-800">
//                             {airReservations[0]?.["air:AirPricingInfo"]?.BasePrice}
//                           </p>
//                         </div>
//                         <div className="bg-white rounded-xl p-4 border border-emerald-200">
//                           <p className="text-sm text-slate-500 mb-1">Taxes & Fees</p>
//                           <p className="text-xl font-bold text-slate-800">
//                             {airReservations[0]?.["air:AirPricingInfo"]?.Taxes}
//                           </p>
//                         </div>
//                         <div className="bg-white rounded-xl p-4 border border-emerald-200">
//                           <p className="text-sm text-slate-500 mb-1">Total Amount</p>
//                           <p className="text-2xl font-bold text-emerald-600">
//                             {airReservations[0]?.["air:AirPricingInfo"]?.TotalPrice}
//                           </p>
//                         </div>
//                       </div>
//                     </div>

//                     {/* Optional Services */}
//                     {optionalServices.length > 0 && (
//                       <div>
//                         <div className="flex items-center gap-3 mb-6">
//                           <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
//                             <CreditCard className="w-5 h-5 text-purple-600" />
//                           </div>
//                           <h3 className="text-2xl font-bold text-slate-800">Additional Services</h3>
//                         </div>

//                         <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
//                           <table className="w-full">
//                             <thead className="bg-slate-50">
//                               <tr>
//                                 <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Service</th>
//                                 <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">Price</th>
//                               </tr>
//                             </thead>
//                             <tbody className="divide-y divide-slate-200">
//                               {optionalServices?.map((service, idx) => (
//                                 <tr key={idx} className="hover:bg-slate-50">
//                                   <td className="px-6 py-4 text-slate-800">
//                                     {service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A"}
//                                   </td>
//                                   <td className="px-6 py-4 text-right font-semibold text-slate-800">
//                                     {service?.TotalPrice || "N/A"}
//                                   </td>
//                                 </tr>
//                               ))}
//                               <tr className="bg-slate-50 font-semibold">
//                                 <td className="px-6 py-4 text-slate-800">Total Services</td>
//                                 <td className="px-6 py-4 text-right text-slate-800">
//                                   {optionalServiceTotal?.TotalPrice || "N/A"}
//                                 </td>
//                               </tr>
//                             </tbody>
//                           </table>
//                         </div>
//                       </div>
//                     )}
//                   </div>

//                   {/* Action Buttons */}
//                   <div className="bg-slate-50 p-6 print:hidden">
//                     <div className="flex flex-wrap gap-4 justify-center">
//                       <button
//                         onClick={() => handleDownloadInvoice(traveler, segments)}
//                         className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
//                       >
//                         <Download className="w-5 h-5" />
//                         Download PDF
//                       </button>

//                       <button
//                         onClick={handlePrintTicket}
//                         className="flex items-center gap-2 px-6 py-3 bg-slate-600 text-white rounded-xl hover:bg-slate-700 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
//                       >
//                         <Printer className="w-5 h-5" />
//                         Print Ticket
//                       </button>

//                       <button
//                         onClick={() => handleShareItinerary(traveler, segments)}
//                         className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
//                       >
//                         <Share2 className="w-5 h-5" />
//                         Share Details
//                       </button>

//                       <button
//                           onClick={handleAirTicketing}
//                           disabled={isGenerating}
//                           className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
//                              isGenerating
//                               ? "bg-slate-400 cursor-not-allowed"
//                               : "bg-purple-600 hover:bg-purple-700"
//                           }`}
//                         >
//                           {isGenerating ? (
//                             <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
//                           ) : (
//                             <Plane className="w-5 h-5" />
//                           )}
//                           {isGenerating ? "Generating..." : "Generate Ticket"}
//                       </button>


//                       <div className="relative group">
//                         <button
//                           onClick={handleAirCancelTicketingReq}
//                           disabled={isCancelled || isCancelling}
//                           className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
//                             isCancelled || isCancelling
//                               ? "bg-slate-400 cursor-not-allowed"
//                               : "bg-red-600 hover:bg-red-700"
//                           }`}
//                         >
//                           {isCancelling ? (
//                             <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
//                           ) : (
//                             <XCircle className="w-5 h-5" />
//                           )}
//                           {isCancelling ? "Cancelling..." : "Cancel Booking"}
//                         </button>

//                         {isCancelled && (
//                           <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 hidden group-hover:block">
//                             <div className="bg-slate-800 text-white text-sm px-3 py-2 rounded-lg whitespace-nowrap">
//                               Booking already cancelled
//                               <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-800"></div>
//                             </div>
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               )
//             })}

//           {/* Return Home */}
//           <div className="text-center mt-12 print:hidden">
//             <Link
//               to="/"
//               className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold text-lg transition-colors duration-200 group"
//             >
//               <MapPin className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
//               Return to Homepage
//             </Link>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }

// export default TicketingSuccess