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
//   Share2,
//   FileText,
//   X
// } from "lucide-react"
// import { useState, useEffect, useRef } from "react"
// import jsPDF from "jspdf"
// import urbaneLogo from "../assets/logo.png"
// import { AirCancelTicketingReq, AirTicketingReq, API_URL, saveCorporateSellPrice } from "../api/api"
// import html2pdf from "html2pdf.js"
// import { useParams, useNavigate } from "react-router-dom"
// import axios from "axios"
// import { toast } from 'react-toastify';

const CorperateImportPNRAddMarkUps = () => {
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
  const { searchRequestId } = useParams()
  const navigate = useNavigate()
  const [isUniversalRecord, setIsUniversalRecord] = useState(false)
  const [productionInfo, setProductionInfo] = useState({name: ""})
  const [projectInfo, setProjectInfo] = useState({name: ""})
  const [gstInfo, setGstInfo] = useState({})
  const [corporateStaff, setCorporateStaff] = useState({})
  const [email, setEmail] = useState("gayatri251101@gmail.com")
  const [emailModalOpen, setEmailModalOpen] = useState(false)
  const [modalData, setModalData] = useState(null)

  useEffect(() => {
    const context = JSON.parse(sessionStorage.getItem("bookingContext") || "{}")
    console.log("Booking Context:", context)
    setBookingContext(context)
  }, [])

  useEffect(() => {
    console.log("searchRequestId: ", searchRequestId)
    const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}")
    const key = staff.staffUniqueKey
    const fetchFlightBookingBySearchId = async () => {
      try {
        const url = `${API_URL}/bookings/staff/${staff?.staffId}/${searchRequestId}`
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
        const newRecordData = {};
        // // console.log(response.data?.searchRequests?.flightBookingList?.[0]?.Tickets)
        setTickets(response.data?.searchRequests?.flightBookingList?.[0]?.Tickets)        
        // flightBookings.forEach((booking, index) => {
        //   const locatorCode =
        //     booking?.ProviderReservationInfo?.LocatorCode || `unknown_${index}`;

        //   // ✅ Ensure OptionalServices is always an array
        //   const optionalServices = Array.isArray(booking?.OptionalServices?.OptionalServiceList)
        //     ? booking.OptionalServices?.OptionalServiceList
        //     : [];

        //   // ✅ Calculate total safely
        //   const optionalServiceTotalValue = booking?.OptionalServices?.OptionalServiceTotal ? booking?.OptionalServices?.OptionalServiceTotal : optionalServices.reduce((sum, s) => {
        //     const price = typeof s?.TotalPrice === "string"
        //       ? parseFloat(s.TotalPrice.replace("INR", "").trim()) || 0
        //       : 0;
        //     return sum + price;
        //   }, 0);
        //   newRecordData[locatorCode] = {
        //     bookingTravelers: booking?.FlightTravelersList || [],
        //     airSegments: booking?.AirSegmentList || [],
        //     pricingInfo: booking?.AirPricingInfo || [],
        //     optionalServices,
        //     optionalServiceTotal: {
        //       TotalPrice: "INR"+optionalServiceTotalValue,
        //     },
        //     airReservations: [
        //       {
        //         "air:AirPricingInfo": booking?.AirPricingInfo || [],
        //         "air:AirSegment": booking?.AirSegmentList || [],
        //       },
        //     ],
        //     gdspnr: locatorCode,
        //     airlinepnr:
        //       response.data?.searchRequests?.airlineLocatorCodes?.[index] || "",
        //     freeSeats: booking?.FreeSeats || [],
        //     isCancelled: false,
        //     isCancelling: false,
        //     UploadImageDocumentUrl : booking?.UploadImageDocumentUrl
        //   };
        // });
        const newUploadedImages = {};

        flightBookings.forEach((booking, index) => {
          const locatorCode = booking?.ProviderReservationInfo?.LocatorCode || `unknown_${index}`;

          const optionalServices = Array.isArray(booking?.OptionalServices?.OptionalServiceList)
            ? booking.OptionalServices?.OptionalServiceList
            : [];

          const optionalServiceTotalValue = booking?.OptionalServices?.OptionalServiceTotal
            ? booking?.OptionalServices?.OptionalServiceTotal
            : optionalServices.reduce((sum, s) => {
                const price = typeof s?.TotalPrice === "string"
                  ? parseFloat(s.TotalPrice.replace("INR", "").trim()) || 0
                  : 0;
                return sum + price;
              }, 0);

          newRecordData[locatorCode] = {
            bookingTravelers: booking?.FlightTravelersList || [],
            airSegments: booking?.AirSegmentList || [],
            pricingInfo: booking?.AirPricingInfo || [],
            optionalServices,
            optionalServiceTotal: { TotalPrice: "INR" + optionalServiceTotalValue },
            airReservations: [
              {
                "air:AirPricingInfo": booking?.AirPricingInfo || [],
                "air:AirSegment": booking?.AirSegmentList || [],
              },
            ],
            gdspnr: locatorCode,
            airlinepnr: response.data?.searchRequests?.airlineLocatorCodes?.[index] || "",
            freeSeats: booking?.FreeSeats || [],
            isCancelled: false,
            isCancelling: false,
            UploadImageDocumentUrl: booking?.UploadImageDocumentUrl || null,
          };

          // ✅ Initialize uploadedImages state if URL exists
          if (booking?.UploadImageDocumentUrl) {
            newUploadedImages[locatorCode] = booking.UploadImageDocumentUrl;
          }
        });

        setRecordData(newRecordData);
        setUploadedImages(newUploadedImages);

        setRecordData(newRecordData);
        setUniversalRecords(flightBookings);
        setIsUniversalRecord(true)
        // Extract corporate, production, project, and GST info from response
        const searchRequests = response.data?.searchRequests || {}
        setCorporateStaff({
          name: searchRequests?.staffId ? searchRequests?.StaffDetails?.name : "", // Fallback to sample
          email: searchRequests?.staffId ? searchRequests?.StaffDetails?.email : "",  // From sample
        })
        setProductionInfo( searchRequests?.ProductionId ? {
          name: searchRequests?.ProductionId ? searchRequests?.Productions?.productionName : "" // Fallback
        } : null)
        setProjectInfo(searchRequests?.ProjectId ? {
          name: searchRequests?.ProjectId ? searchRequests.Projects?.name : "" // Fallback
        } : null)

        if (searchRequests?.ProductionId && searchRequests?.Productions?.gstDetails) {
          const { gstArea, gstCity, gstPostalCode, gstCompanyName, gstAddress, gstEmail, gstPhoneNumber } =
            searchRequests?.Productions?.gstDetails;

          // ✅ Build address parts safely (skip null/undefined)
          const addressParts = [gstAddress, gstArea, gstCity, gstPostalCode].filter(Boolean).join(",  ");

          setGstInfo({
            number: addressParts || null,
            companyName: gstCompanyName || null,
            address: gstAddress || null,
            email: gstEmail || null,
            phone: gstPhoneNumber || null,
          });
        } else {
          setGstInfo(null);
        }
        if (!response.data.Projects || response.data.Projects.length === 0) {
          toast.error("No projects found for this production")
        }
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
  }, [searchRequestId, navigate]);

  const getSeatFodrSegment = (segmentKey, freeSeats, optionalServices) => {
    const seatService = optionalServices.find(
      service =>
        service.Type === "PreReservedSeatAssignment" &&
        service?.ServiceData?.AirSegmentRef === segmentKey
    )
    const free = Array.isArray(freeSeats) ? freeSeats : freeSeats ? [freeSeats] : []
    const freeSeat = free.find(seat => seat.SegmentRef === segmentKey)
    return seatService?.ServiceData?.Data || freeSeat?.Seat || "Preferred Seats"
  }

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
        service?.ServiceData?.AirSegmentRef?.trim() === segmentKey?.trim()
    )
    if (seatService) {
      const serviceData = seatService?.ServiceData
      return serviceData?.Data ||
            seatService?.ServiceInfo?.["common_v52_0:Description"] ||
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
                <td>${service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || ""}</td>
                <td>${service?.TotalPrice || ""}</td>
              </tr>
            `).join('')}
            <tr><td>Total Services</td><td>${optionalServiceTotal?.TotalPrice || ""}</td></tr>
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
            <p>GDS PNR: ${gdspnr || ""}</p>
            <p>Airline PNR: ${airlinepnr || ""}</p>
          </div>
        </header>

        <section class="section corporate">
          <h2>Corporate & Project Information</h2>
          <p>Corporate Staff: ${bookingContext?.staffInfo?.name || ""}</p>
          <p>Email: ${bookingContext?.staffInfo?.email || ""}</p>
          <p>Production: ${bookingContext?.productionInfo?.productionName || ""}</p>
          <p>Project: ${bookingContext?.project?.name || ""}</p>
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
                  <td>${traveler?.["common_v52_0:PhoneNumber"]?.Number || ""}</td>
                  <td>${traveler?.["common_v52_0:Email"]?.EmailID || ""}</td>
                  <td>${traveler?.TravelerType || ""}</td>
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
                  <td>${segment?.Carrier || ""} ${segment?.FlightNumber || ""} (${segment?.Origin || ""} → ${segment?.Destination || ""})</td>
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
                  <td>${segment?.Carrier || ""} ${segment?.FlightNumber || ""}</td>
                  <td>${segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : ""}</td>
                  <td>${segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : ""}</td>
                  <td>${segment?.TravelTime || ""} min</td>
                  <td>${segment?.CabinClass || ""}</td>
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

  const handleMarkupChange = (pricingKey, locatorCode, category, value) => {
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
        const travelerType = traveler?.TravelerType || "ADT"
        let pricingInfo = null
        for (const reservation of airReservations) {
          const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"]) ? reservation["air:AirPricingInfo"] : [reservation["air:AirPricingInfo"]]
          pricingInfo = pricingInfos.find(p => p?.["air:PassengerType"]?.Code === travelerType)
          if (pricingInfo) break
        }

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
      console.log(markupData[locatorCode])
      console.log("Saving markup data:", markupData[locatorCode])

      const flightKeys = [];
      const optionalKeys = [];

      for (const key of Object.keys(markupData[locatorCode] || {})) {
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

      const optionalData = optionalKeys.length > 0
        ? optionalKeys.map(optionalKey => ({
            id: optionalKey.split("optional_")[1],
            value: markupData[locatorCode][optionalKey],
          }))
        : null;
      console.log("Flight Data:", flightData);
      console.log("Optional Service Data:", optionalData);
      // const respCreateReservation = JSON.parse(sessionStorage.getItem("respCreateReservation") || "{}")
      // console.log("Booking respCreateReservation:", respCreateReservation)
      const respCreateReservation = {
        searchId: searchRequestId
      }
      const requestData = {
        flights: flightData,
        optionals: optionalData,
        bookingContext,
        respCreateReservation: respCreateReservation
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
                  <span>${gdspnr || ""}</span>
                </div>
                <div>
                  <span>Airline PNR:</span>
                  <span>${airlinepnr || ""}</span>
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
                    <p><strong>${bookingTravelers[0]?.FirstName || ""} ${bookingTravelers[0]?.LastName || ""}</strong></p>
                    <p><strong>Email:</strong> ${bookingTravelers[0]?.EmailID?.[0]?.EmailID|| ""}</p>
                    <p><strong>Phone:</strong> ${bookingTravelers[0]?.PhoneNumber?.[0]?.PhoneNumber || ""}</p>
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
                ${bookingTravelers
                    .map(
                      (traveler) => `
                    <tr>
                    <td>${traveler?.Prefix || ""} ${traveler?.FirstName || ""} ${traveler?.LastName || ""}</td>
                    <td>${traveler?.EmailID?.[0]?.EmailID|| ""}</td>
                    <td>${traveler?.PhoneNumber?.[0]?.PhoneNumber || ""}</td>
                    <td>${traveler?.TravelerType || "Adult"}</td>
                  </tr>
                  `,
                    )
                    .join("")}            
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

                    pricingInfo = pricingInfos.find((p) =>
                      p?.PassengerTypeList.find((pt) => pt.Code === travelerType && pt?.BookingTravelerRef === traveler?.Key)
                    )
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
                      <td>${traveler.FirstName} ${traveler.LastName}</td>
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
                        <td>${service?.ServiceInfo?.["common_v52_0:Description"] || ""}</td>
                        <td>${service?.TotalPrice || ""}</td>
                        <td>INR${service?.SellPrice || "0.00"}</td>
                      </tr>
                    `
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
            </div> <!-- ✅ close .content -->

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
    const element = document.createElement("div")
    element.innerHTML = htmlContent

    const opt = {
      margin: 2,
      filename: `pnr_confirmation_${bookingTravelers[0]?.FirstName}_${locatorCode || "unknown"}.pdf`,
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
                  <span>${gdspnr || ""}</span>
                </div>
                <div>
                  <span>Airline PNR:</span>
                  <span>${airlinepnr || ""}</span>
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
                    <p><strong>${bookingTravelers[0]?.FirstName || ""} ${bookingTravelers[0]?.LastName || ""}</strong></p>
                    <p><strong>Email:</strong> ${bookingTravelers[0]?.EmailID?.[0]?.EmailID|| ""}</p>
                    <p><strong>Phone:</strong> ${bookingTravelers[0]?.PhoneNumber?.[0]?.PhoneNumber || ""}</p>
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
                ${bookingTravelers
                    .map(
                      (traveler) => `
                    <tr>
                    <td>${traveler?.Prefix || ""} ${traveler?.FirstName || ""} ${traveler?.LastName || ""}</td>
                    <td>${traveler?.EmailID?.[0]?.EmailID|| ""}</td>
                    <td>${traveler?.PhoneNumber?.[0]?.PhoneNumber || ""}</td>
                    <td>${traveler?.TravelerType || "Adult"}</td>
                  </tr>
                  `,
                    )
                    .join("")}            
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
                        <td>${service?.ServiceInfo?.["common_v52_0:Description"] || ""}</td>                       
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

    const element = document.createElement("div")
    element.innerHTML = htmlContent

    const opt = {
      margin: 2,
      filename: `pnr_confirmation_${bookingTravelers[0]?.FirstName}_${locatorCode || "unknown"}.pdf`,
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
    // Generate HTML content (your existing code)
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
                  <span>${gdspnr || ""}</span>
                </div>
                <div>
                  <span>Airline PNR:</span>
                  <span>${airlinepnr || ""}</span>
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
                    <p><strong>${bookingTravelers[0]?.FirstName || ""} ${bookingTravelers[0]?.LastName || ""}</strong></p>
                    <p><strong>Email:</strong> ${bookingTravelers[0]?.EmailID?.[0]?.EmailID|| ""}</p>
                    <p><strong>Phone:</strong> ${bookingTravelers[0]?.PhoneNumber?.[0]?.PhoneNumber || ""}</p>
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
                ${bookingTravelers
                    .map(
                      (traveler) => `
                    <tr>
                    <td>${traveler?.Prefix || ""} ${traveler?.FirstName || ""} ${traveler?.LastName || ""}</td>
                    <td>${traveler?.EmailID?.[0]?.EmailID|| ""}</td>
                    <td>${traveler?.PhoneNumber?.[0]?.PhoneNumber || ""}</td>
                    <td>${traveler?.TravelerType || "Adult"}</td>
                  </tr>
                  `,
                    )
                    .join("")}            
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

                    pricingInfo = pricingInfos.find((p) =>
                      p?.PassengerTypeList.find((pt) => pt.Code === travelerType && pt?.BookingTravelerRef === traveler?.Key)
                    )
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
                      <td>${traveler.FirstName} ${traveler.LastName}</td>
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
                    </tr>
                  </thead>
                  <tbody>
                    ${optionalServices
                      .map(
                        (service) => `
                      <tr>
                        <td>${service?.ServiceInfo?.["common_v52_0:Description"] || ""}</td>
                        <td>${service?.TotalPrice || ""}</td>
                      </tr>
                    `,
                      )
                      .join("")}
                    <tr>
                      <td>Total Services</td>
                      <td>${optionalServiceTotal?.TotalPrice || ""}</td>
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
                  <span>${gdspnr || ""}</span>
                </div>
                <div>
                  <span>Airline PNR:</span>
                  <span>${airlinepnr || ""}</span>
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
                    <p><strong>${bookingTravelers[0]?.FirstName || ""} ${bookingTravelers[0]?.LastName || ""}</strong></p>
                    <p><strong>Email:</strong> ${bookingTravelers[0]?.EmailID?.[0]?.EmailID|| ""}</p>
                    <p><strong>Phone:</strong> ${bookingTravelers[0]?.PhoneNumber?.[0]?.PhoneNumber || ""}</p>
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
                ${bookingTravelers
                    .map(
                      (traveler) => `
                    <tr>
                    <td>${traveler?.Prefix || ""} ${traveler?.FirstName || ""} ${traveler?.LastName || ""}</td>
                    <td>${traveler?.EmailID?.[0]?.EmailID|| ""}</td>
                    <td>${traveler?.PhoneNumber?.[0]?.PhoneNumber || ""}</td>
                    <td>${traveler?.TravelerType || "Adult"}</td>
                  </tr>
                  `,
                    )
                    .join("")}            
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
                        <td>${service?.ServiceInfo?.["common_v52_0:Description"] || ""}</td>                       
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

  const MarkupInput = ({ pricingKey, label, category, baseAmount, icon: Icon, locatorCode, sellPrice}) => {
    const [inputError, setInputError] = useState("");

    const handleInputChange = (e) => {
      const value = e.target.value;
      const numValue = Number.parseFloat(value.replace(/[^0-9.]/g, "")) || 0;

      if (numValue < baseAmount) {
        setInputError(`Sell price must be at least ₹${baseAmount.toLocaleString()}`);
      } else {
        setInputError("");
      }

      handleMarkupChange(pricingKey, locatorCode, category, value);
    };

    const isDisabled = isMarkupSaved[locatorCode]?.[pricingKey] ?? false;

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
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Purchase Price
            </label>
            <div className="px-3 py-2 bg-blue-50 border border-blue-200 rounded-md text-sm font-medium text-blue-700">
              ₹{baseAmount.toLocaleString()}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Sell Price
            </label>
            <div className="relative">
            <input
              type="number"
              min={baseAmount}
              step="0.01"
              value={markupData[locatorCode]?.[category] ?? sellPrice}
              placeholder={baseAmount.toLocaleString()}
              onChange={handleInputChange}
              disabled={isMarkupSaved[locatorCode]?.[pricingKey] ?? false} // ✅ disable only after Save button
              className={`w-full px-3 py-2 border ${
                inputError ? "border-red-500" : "border-gray-300"
              } rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                isMarkupSaved[locatorCode]?.[pricingKey] ? "bg-gray-100 cursor-not-allowed" : ""
              }`}
            />

              {inputError && (
                <div className="absolute -bottom-6 text-xs text-red-500">
                  {inputError}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  function getTravelerTickets(travelerKey, tickets) {
    return tickets.filter(ticket => ticket.BookingTravelerRef === travelerKey);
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

      const response = await axios.post(
        `${API_URL}/bookings/staff/${staff.staffId}/send-csv-email`,
        {
          searchRequestIds: [searchRequestId],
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

  {return (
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
            <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">
              Booking Confirmed!
            </h1>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Your flight reservation has been successfully processed.
              {universalRecords.length} booking(s) confirmed.
            </p>
          </div>

          {isUniversalRecord &&
            universalRecords.map((record, recordIndex) => {
              const locatorCode = record?.ProviderReservationInfo?.LocatorCode || `unknown_${recordIndex}`;
              const data = recordData[locatorCode] || {};
              const bookingTravelers = data.bookingTravelers || [];
              const segments = data.airSegments || [];
              const pricingInfo = data.pricingInfo || [];
              const optionalServices = data.optionalServices || [];
              const optionalServiceTotal = data.optionalServiceTotal || {};
              const airReservations = data.airReservations || [];
              const gdspnr = data.gdspnr || "";
              const airlinepnr = data.airlinepnr || "";

              let totalBase = 0;
              let totalTaxes = 0;
              let totalAmount = 0;

              airReservations.forEach((reservation) => {
                const pricingInfos = Array.isArray(
                  reservation?.["air:AirPricingInfo"]
                )
                  ? reservation["air:AirPricingInfo"]
                  : [reservation["air:AirPricingInfo"]];
                pricingInfos.forEach((pricing) => {
                  totalBase += parseFloat(
                    pricing?.BasePrice?.replace("INR", "") || 0
                  );
                  totalTaxes += parseFloat(
                    pricing?.Taxes?.replace("INR", "") || 0
                  );
                  totalAmount += parseFloat(
                    pricing?.TotalPrice?.replace("INR", "") || 0
                  );
                });
              });

              const bookingTravelerscard = bookingTravelers.map((traveler, idx) => {
                const travelerType = traveler?.TravelerType || "ADT";
                const travelerName =
                  typeof traveler.BookingTravelerName === "string"
                    ? parseIfString(traveler.BookingTravelerName)
                    : traveler.BookingTravelerName || {};
                const travelerAddress =
                  typeof traveler.Address === "string"
                    ? parseIfString(traveler.Address)
                    : traveler.Address || {};
                const travelerSSR = Array.isArray(traveler.TravelerSSRList)
                  ? traveler.TravelerSSRList
                  : parseIfString(traveler.TravelerSSRList) || [];
                const travelerEmail = traveler.EmailID
                  ? Array.isArray(traveler.EmailID)
                    ? traveler.EmailID[0]
                    : traveler.EmailID
                  : traveler.Email
                  ? Array.isArray(traveler.Email)
                    ? traveler.Email[0]?.EmailID
                    : traveler.Email?.EmailID
                  : null;
                const travelerPhone = traveler.PhoneNumber
                  ? Array.isArray(traveler.PhoneNumber)
                    ? traveler.PhoneNumber[0]?.Number
                    : traveler.PhoneNumber?.Number
                  : null;
                  
                const travelerTickets = getTravelerTickets(traveler?.Key, tickets);

                let travelerPricing = pricingInfo.find((p) => p?.PassengerTypeList.find((pt) =>  pt?.Code === travelerType && pt.BookingTravelerRef === traveler?.Key)) || {};
                const category = `flight_${travelerPricing.Key}`;
                const TotalPrice = parseFloat(
                  travelerPricing?.TotalPrice?.replace("INR", "") || 0
                );
                const BasePrice = parseFloat(
                  travelerPricing?.BasePrice?.replace("INR", "") || 0
                );
                const Taxes = parseFloat(
                  travelerPricing?.Taxes?.replace("INR", "") || 0
                );
                const baseAmount = parseFloat(travelerPricing?.TotalPrice?.replace("INR", "") || 0)
                const label = `Flight Price for ${traveler?.FirstName || ""} ${traveler?.LastName || ""}`  
                
                const uniquePricing = [];
                const pricingCounts = {};
                const travelerPricingMap = {};
                travelerPricingMap[traveler.Key || `key_${recordIndex}`] = travelerPricing;
                if (!uniquePricing.find(up => up.Key === travelerPricing.Key)) {
                  uniquePricing.push(travelerPricing);
                }
            
                const travelerTicketsMap = {};
                (tickets[locatorCode] || []).forEach(ticket => {
                  if (ticket.BookingTravelerRef) {
                    if (!travelerTicketsMap[ticket.BookingTravelerRef]) {
                      travelerTicketsMap[ticket.BookingTravelerRef] = [];
                    }
                    travelerTicketsMap[ticket.BookingTravelerRef].push(ticket);
                  }
                });

                const uploadedCount = Object.keys(uploadedImages).filter(k => k.startsWith(`${locatorCode}_`)).length;
                const allUploaded = uploadedCount >= bookingTravelers.length;

                const travelerServices = optionalServices.filter(
                  service => service?.ServiceData?.BookingTravelerRef === traveler?.Key
                )                
                const travelerServicesTotalValue = travelerServices.reduce((sum, s) => {
                  const price = typeof s?.TotalPrice === "string"
                    ? parseFloat(s.TotalPrice.replace("INR", "").trim()) || 0
                    : 0;
                  return sum + price;
                }, 0);

                return (        
                  <div key={idx} className="bg-white rounded-3xl shadow-xl mb-8 overflow-hidden border border-slate-200 print:shadow-none print:border-none print:mb-4" >                  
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

                    {travelerTickets.length > 0 && (
                    <div className="bg-gradient-to-r from-blue-300 to-indigo-400 text-white px-8 py-2">
                      <div className="flex flex-col justify-between items-end">
                        <div className="flex items-center">
                          <div>
                            <h2 className="text-xl font-bold">Ticket Number</h2>                       
                             {travelerTickets.map((ticket) => (
                                <p key={ticket.ticketId} className="text-blue-100">
                                  {ticket?.TicketNumber}
                                </p>
                              ))}                        
                          </div>
                        </div>
                      </div>
                    </div>
                    )} 

                    <div className="p-8 space-y-8">
                      {/* Corporate & Project Information Section */}
                      {(productionInfo || projectInfo) && (
                        <div className="bg-slate-50 rounded-2xl p-6">
                          <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <Building className="w-5 h-5 text-blue-600" />
                            </div>
                            <h3 className="text-2xl font-bold text-slate-800">Corporate & Project Information</h3>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex items-center gap-2">
                              <User className="w-5 h-5 text-blue-600" />
                              <span>Corporate Staff: {corporateStaff?.name || ""}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Mail className="w-5 h-5 text-blue-600" />
                              <span>Email: {corporateStaff?.email || ""}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Briefcase className="w-5 h-5 text-blue-600" />
                              <span>Production: {productionInfo?.name || ""}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Building className="w-5 h-5 text-blue-600" />
                              <span>Project: {projectInfo?.name || ""}</span>
                            </div>
                          </div>
                          {gstInfo && (
                            <div className="mt-4">
                              <div className="flex items-center gap-2 mb-2">
                                <Shield className="w-5 h-5 text-blue-600" />
                                <span>GST Number: {gstInfo.number}</span>
                              </div>
                              <div className="flex items-center gap-2 mb-2">
                                <Building className="w-5 h-5 text-blue-600" />
                                <span>Company Name: {gstInfo.companyName}</span>
                              </div>
                              <div className="flex items-center gap-2 mb-2">
                                <MapPin className="w-5 h-5 text-blue-600" />
                                <span>GST Address: {gstInfo.address}</span>
                              </div>
                              <div className="flex items-center gap-2 mb-2">
                                <Mail className="w-5 h-5 text-blue-600" />
                                <span>GST Email: {gstInfo.email}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Phone className="w-5 h-5 text-blue-600" />
                                <span>GST Phone: {gstInfo.phone}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      )}                    
        
                      <div className="bg-slate-50 rounded-2xl p-6">                    
                        <div className="flex items-center gap-3 mb-6">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="w-5 h-5 text-blue-600" />
                          </div>
                          <h3 className="text-2xl font-bold text-slate-800">Passenger Information</h3>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full bg-white rounded-xl border border-slate-200">
                            <thead className="bg-slate-50">
                              <tr>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Full Name</th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Contact Number</th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Email Address</th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Passenger Type</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">                           
                              <tr key={idx} className="hover:bg-slate-50">
                                <td className="px-6 py-4 font-semibold text-slate-800">
                                  {traveler?.Prefix || ""} {traveler?.FirstName || ""} {traveler?.LastName || ""}
                                </td>
                                <td className="px-6 py-4 text-slate-600">
                                  {travelerPhone || "No phone available"}
                                </td>
                                <td className="px-6 py-4 text-slate-600">
                                  {travelerEmail?.EmailID || "No email available"}
                                </td>
                                <td className="px-6 py-4">
                                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                                    {traveler?.TravelerType || "ADT"}
                                  </span>
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>                          
                      </div> 

                      <div className="bg-gradient-to-r my-3 from-emerald-50 to-teal-50 rounded-xl p-6 border border-emerald-200">
                        <div className="flex items-center gap-3 mb-6">
                          <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                            <CreditCard className="w-5 h-5 text-emerald-600" />
                          </div>
                          <h3 className="text-2xl font-bold text-slate-800">Pricing Details</h3>
                        </div>

                        <div className="grid md:grid-cols-3 gap-6">
                          <div className="bg-white rounded-xl p-4 border border-emerald-200">
                            <p className="text-sm text-slate-500 mb-1">Base Price</p>
                            <p className="text-xl font-bold text-slate-800">INR{BasePrice.toFixed(2)}</p>
                          </div>
                          <div className="bg-white rounded-xl p-4 border border-emerald-200">
                            <p className="text-sm text-slate-500 mb-1">Taxes & Fees</p>
                            <p className="text-xl font-bold text-slate-800"> INR{Taxes.toFixed(2)}</p>
                          </div>
                          <div className="bg-white rounded-xl p-4 border border-emerald-200">
                            <p className="text-sm text-slate-500 mb-1">Total Amount</p>
                            <p className="text-2xl font-bold text-emerald-600"> INR{TotalPrice.toFixed(2)}</p>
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
                                        "/placeholder.svg?height=40&width=40&text=" + (segment?.Carrier || "")
                                      }
                                      alt={`${segment?.Carrier}`}
                                      className="object-contain"
                                      onError={(e) => {
                                        e.target.src =
                                          "/placeholder.svg?height=40&width=40&text=" + (segment?.Carrier || "")
                                      }}
                                    />
                                  </div>
                                  <div>
                                    <p className="text-lg font-bold text-slate-800">
                                      {segment?.Carrier || ""} {segment?.FlightNumber || ""}
                                    </p>
                                    <p className="text-slate-600">
                                      {segment?.Origin || ""} → {segment?.Destination || ""}
                                    </p>
                                  </div>
                                </div>

                                <div className="bg-white rounded-lg px-4 py-2 border border-blue-200">
                                  <p className="text-sm text-slate-500">Seat</p>
                                  <p className="font-semibold text-slate-800">
                                    {getSeatForSegment(segment?.Key, data.freeSeats, travelerServices)}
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
                                      {segment?.Carrier || ""} {segment?.FlightNumber || ""}
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 text-slate-600">
                                    {segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : ""}
                                  </td>
                                  <td className="px-6 py-4 text-slate-600">
                                    {segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : ""}
                                  </td>
                                  <td className="px-6 py-4 text-slate-600">{segment?.TravelTime || ""} min</td>
                                  <td className="px-6 py-4">
                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                                      {segment?.CabinClass || ""}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>  
                                              
                      {travelerServices.length > 0 && (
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
                                      {service?.ServiceInfo?.["common_v52_0:Description"] || ""}
                                    </td>
                                    <td className="px-6 py-4 text-right font-semibold text-slate-800">
                                      {service?.TotalPrice || ""}
                                    </td>
                                  </tr>
                                ))}
                                <tr className="bg-slate-50 font-semibold">
                                  <td className="px-6 py-4 text-slate-800">Total Services</td>
                                  <td className="px-6 py-4 text-right text-slate-800">
                                    INR{travelerServicesTotalValue || ""}
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )} 
                    </div>                        
                  </div>
                );
              });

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
                              
                          let travelerPricing = pricingInfo.find((p) => p?.PassengerTypeList.find((pt) =>  pt?.Code === travelerType && pt.BookingTravelerRef === traveler?.Key)) || {};
                          const category = `flight_${travelerPricing.Key}`;
                          const TotalPrice = parseFloat(
                            travelerPricing?.TotalPrice?.replace("INR", "") || 0
                          );
                          const BasePrice = parseFloat(
                            travelerPricing?.BasePrice?.replace("INR", "") || 0
                          );
                          const Taxes = parseFloat(
                            travelerPricing?.Taxes?.replace("INR", "") || 0
                          );
                          const baseAmount = parseFloat(travelerPricing?.TotalPrice?.replace("INR", "") || 0)
                          const label = `Flight Price for ${traveler?.FirstName || ""} ${traveler?.LastName || ""}`  
                          const sellPrice =  travelerPricing?.SellPrice || 0
                        return (
                          <MarkupInput
                            key={category}
                            label={label}
                            category={category}
                            baseAmount={baseAmount}
                            icon={Plane}
                            locatorCode={locatorCode}
                            sellPrice={sellPrice}
                          />
                        )
                        })}

                        {optionalServices.map((service, idx) => {
                          const baseAmount = parseFloat(service.TotalPrice?.replace("INR", "") || 0)
                          const label = service?.ServiceInfo?.["common_v52_0:Description"] || "Additional Service"
                          const category = `optional_${service.Key || idx}`
                          const sellPrice =  service?.SellPrice || 0

                          return (
                            <MarkupInput
                              key={category}
                              label={label}
                              category={category}
                              baseAmount={baseAmount}
                              icon={Gift}
                              locatorCode={locatorCode}
                              sellPrice={sellPrice}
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
                            {/* <input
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
                            </button> */}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageChange(locatorCode, e)}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                          />

                          <button
                            onClick={() => handleUploadImage(locatorCode)}
                            disabled={isUploading[locatorCode] || !imageFiles[locatorCode]}
                            className={`px-6 py-2 text-white rounded-md transition ${
                              isUploading[locatorCode] || !imageFiles[locatorCode]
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
                          {(uploadedImages[locatorCode] || recordData[locatorCode]?.UploadImageDocumentUrl) && (
                            <div className="mt-4">
                              <p className="text-sm text-green-600 mb-2">
                                Image uploaded to: {uploadedImages[locatorCode] || recordData[locatorCode]?.UploadImageDocumentUrl}
                              </p>
                              <img
                                src={uploadedImages[locatorCode] || recordData[locatorCode]?.UploadImageDocumentUrl}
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
                              )
                            }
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
                          
                      <button
                          onClick={handleSendEmail}
                          disabled={!uploadedImages?.[locatorCode]}
                          className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                            !uploadedImages?.[locatorCode]
                              ? "bg-slate-400 cursor-not-allowed"
                              : "bg-yellow-600 hover:bg-yellow-700"
                          }`}
                        >
                          <Mail className="w-5 h-5" />
                          <span className="font-semibold">Send CSV Email To Accounts</span>
                        </button>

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
                            disabled={!uploadedImages[locatorCode]}
                            className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-teal-600 hover:bg-teal-700"}`}                        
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
                            disabled={data.isCancelled || data.isCancelling || !uploadedImages[locatorCode]}
                            className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                              data.isCancelled || data.isCancelling || !uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-red-600 hover:bg-red-700"
                            }`}
                          >
                            {data.isCancelling ? (
                              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <XCircle className="w-5 h-5" />
                            )}
                            {data.isCancelling ? "Cancelling..." : "Cancel Booking"}
                          </button>

                          {data.isCancelled && (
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
  );}
}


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
import { useParams, useNavigate } from "react-router-dom"
import axios from "axios"
import { toast } from 'react-toastify';

const CorperateImportPNRAddMarkUp = () => {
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
  const { searchRequestId } = useParams()
  const navigate = useNavigate()
  const [isUniversalRecord, setIsUniversalRecord] = useState(false)
  const [productionInfo, setProductionInfo] = useState({name: ""})
  const [projectInfo, setProjectInfo] = useState({name: ""})
  const [gstInfo, setGstInfo] = useState({})
  const [corporateStaff, setCorporateStaff] = useState({})
  const [email, setEmail] = useState("gayatri251101@gmail.com")
  const [emailModalOpen, setEmailModalOpen] = useState(false)
  const [modalData, setModalData] = useState(null)
  const [buttonLoading, setButtonLoading] = useState({})

  useEffect(() => {
    const context = JSON.parse(sessionStorage.getItem("bookingContext") || "{}")
    console.log("Booking Context:", context)
    setBookingContext(context)
  }, [])

  useEffect(() => {
    console.log("searchRequestId: ", searchRequestId)
    const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}")
    const key = staff.staffUniqueKey
    const fetchFlightBookingBySearchId = async () => {
      try {
        const url = `${API_URL}/bookings/staff/${staff?.staffId}/${searchRequestId}`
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
        const newRecordData = {};
        console.log(response.data?.searchRequests?.flightBookingList?.[0]?.Tickets)
        setTickets(response.data?.searchRequests?.flightBookingList?.[0]?.Tickets)        
        // flightBookings.forEach((booking, index) => {
        //   const locatorCode =
        //     booking?.ProviderReservationInfo?.LocatorCode || `unknown_${index}`;

        //   // ✅ Ensure OptionalServices is always an array
        //   const optionalServices = Array.isArray(booking?.OptionalServices?.OptionalServiceList)
        //     ? booking.OptionalServices?.OptionalServiceList
        //     : [];

        //   // ✅ Calculate total safely
        //   const optionalServiceTotalValue = booking?.OptionalServices?.OptionalServiceTotal ? booking?.OptionalServices?.OptionalServiceTotal : optionalServices.reduce((sum, s) => {
        //     const price = typeof s?.TotalPrice === "string"
        //       ? parseFloat(s.TotalPrice.replace("INR", "").trim()) || 0
        //       : 0;
        //     return sum + price;
        //   }, 0);
        //   newRecordData[locatorCode] = {
        //     bookingTravelers: booking?.FlightTravelersList || [],
        //     airSegments: booking?.AirSegmentList || [],
        //     pricingInfo: booking?.AirPricingInfo || [],
        //     optionalServices,
        //     optionalServiceTotal: {
        //       TotalPrice: "INR"+optionalServiceTotalValue,
        //     },
        //     airReservations: [
        //       {
        //         "air:AirPricingInfo": booking?.AirPricingInfo || [],
        //         "air:AirSegment": booking?.AirSegmentList || [],
        //       },
        //     ],
        //     gdspnr: locatorCode,
        //     airlinepnr:
        //       response.data?.searchRequests?.airlineLocatorCodes?.[index] || "",
        //     freeSeats: booking?.FreeSeats || [],
        //     isCancelled: false,
        //     isCancelling: false,
        //     UploadImageDocumentUrl : booking?.UploadImageDocumentUrl
        //   };
        // });
        const newUploadedImages = {};

        flightBookings.forEach((booking, index) => {
          const locatorCode = booking?.ProviderReservationInfo?.LocatorCode || `unknown_${index}`;

          const optionalServices = Array.isArray(booking?.OptionalServices?.OptionalServiceList)
            ? booking.OptionalServices?.OptionalServiceList
            : [];

          const optionalServiceTotalValue = booking?.OptionalServices?.OptionalServiceTotal
            ? booking?.OptionalServices?.OptionalServiceTotal
            : optionalServices.reduce((sum, s) => {
                const price = typeof s?.TotalPrice === "string"
                  ? parseFloat(s.TotalPrice.replace("INR", "").trim()) || 0
                  : 0;
                return sum + price;
              }, 0);

          newRecordData[locatorCode] = {
            bookingTravelers: booking?.FlightTravelersList || [],
            airSegments: booking?.AirSegmentList || [],
            pricingInfo: booking?.AirPricingInfo || [],
            optionalServices,
            optionalServiceTotal: { TotalPrice: "INR" + optionalServiceTotalValue },
            airReservations: [
              {
                "air:AirPricingInfo": booking?.AirPricingInfo || [],
                "air:AirSegment": booking?.AirSegmentList || [],
              },
            ],
            gdspnr: locatorCode,
            airlinepnr: response.data?.searchRequests?.airlineLocatorCodes?.[index] || "",
            freeSeats: booking?.FreeSeats || [],
            isCancelled: false,
            isCancelling: false,
            UploadImageDocumentUrl: booking?.UploadImageDocumentUrl || null,
          };

          // ✅ Initialize uploadedImages state if URL exists
          if (booking?.UploadImageDocumentUrl) {
            newUploadedImages[locatorCode] = booking.UploadImageDocumentUrl;
          }
        });

        setRecordData(newRecordData);
        setUploadedImages(newUploadedImages);

        setRecordData(newRecordData);
        setUniversalRecords(flightBookings);
        setIsUniversalRecord(true)
        // Extract corporate, production, project, and GST info from response
        const searchRequests = response.data?.searchRequests || {}
        setCorporateStaff({
          name: searchRequests?.staffId ? searchRequests?.StaffDetails?.name : "", // Fallback to sample
          email: searchRequests?.staffId ? searchRequests?.StaffDetails?.email : "",  // From sample
        })
        setProductionInfo( searchRequests?.ProductionId ? {
          name: searchRequests?.ProductionId ? searchRequests?.Productions?.productionName : "" // Fallback
        } : null)
        setProjectInfo(searchRequests?.ProjectId ? {
          name: searchRequests?.ProjectId ? searchRequests.Projects?.name : "" // Fallback
        } : null)

        if (searchRequests?.ProductionId && searchRequests?.Productions?.gstDetails) {
          const { gstArea, gstCity, gstPostalCode, gstCompanyName, gstAddress, gstEmail, gstPhoneNumber } =
            searchRequests?.Productions?.gstDetails;

          // ✅ Build address parts safely (skip null/undefined)
          const addressParts = [gstAddress, gstArea, gstCity, gstPostalCode].filter(Boolean).join(",  ");

          setGstInfo({
            number: addressParts || null,
            companyName: gstCompanyName || null,
            address: gstAddress || null,
            email: gstEmail || null,
            phone: gstPhoneNumber || null,
          });
        } else {
          setGstInfo(null);
        }
        if (!response.data.Projects || response.data.Projects.length === 0) {
          toast.error("No projects found for this production")
        }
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
  }, [searchRequestId, navigate]);

  const getSeatFodrSegment = (segmentKey, freeSeats, optionalServices) => {
    const seatService = optionalServices.find(
      service =>
        service.Type === "PreReservedSeatAssignment" &&
        service?.ServiceData?.AirSegmentRef === segmentKey
    )
    const free = Array.isArray(freeSeats) ? freeSeats : freeSeats ? [freeSeats] : []
    const freeSeat = free.find(seat => seat.SegmentRef === segmentKey)
    return seatService?.ServiceData?.Data || freeSeat?.Seat || "Preferred Seats"
  }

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
        service?.ServiceData?.AirSegmentRef?.trim() === segmentKey?.trim()
    )
    if (seatService) {
      const serviceData = seatService?.ServiceData
      return serviceData?.Data ||
            seatService?.ServiceInfo?.["common_v52_0:Description"] ||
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
                <td>${service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || ""}</td>
                <td>${service?.TotalPrice || ""}</td>
              </tr>
            `).join('')}
            <tr><td>Total Services</td><td>${optionalServiceTotal?.TotalPrice || ""}</td></tr>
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
            <p>GDS PNR: ${gdspnr || ""}</p>
            <p>Airline PNR: ${airlinepnr || ""}</p>
          </div>
        </header>

        <section class="section corporate">
          <h2>Corporate & Project Information</h2>
          <p>Corporate Staff: ${bookingContext?.staffInfo?.name || ""}</p>
          <p>Email: ${bookingContext?.staffInfo?.email || ""}</p>
          <p>Production: ${bookingContext?.productionInfo?.productionName || ""}</p>
          <p>Project: ${bookingContext?.project?.name || ""}</p>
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
                  <td>${traveler?.["common_v52_0:PhoneNumber"]?.Number || ""}</td>
                  <td>${traveler?.["common_v52_0:Email"]?.EmailID || ""}</td>
                  <td>${traveler?.TravelerType || ""}</td>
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
                  <td>${segment?.Carrier || ""} ${segment?.FlightNumber || ""} (${segment?.Origin || ""} → ${segment?.Destination || ""})</td>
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
                  <td>${segment?.Carrier || ""} ${segment?.FlightNumber || ""}</td>
                  <td>${segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : ""}</td>
                  <td>${segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : ""}</td>
                  <td>${segment?.TravelTime || ""} min</td>
                  <td>${segment?.CabinClass || ""}</td>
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
    const loadingKey = `${locatorCode}_whatsapp`;
    setButtonLoading(prev => ({ ...prev, [loadingKey]: true }));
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
      setButtonLoading(prev => ({ ...prev, [loadingKey]: false }));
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

  const handleMarkupChange = (pricingKey, locatorCode, category, value) => {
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
        const travelerType = traveler?.TravelerType || "ADT"
        let pricingInfo = null
        for (const reservation of airReservations) {
          const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"]) ? reservation["air:AirPricingInfo"] : [reservation["air:AirPricingInfo"]]
          pricingInfo = pricingInfos.find(p => p?.["air:PassengerType"]?.Code === travelerType)
          if (pricingInfo) break
        }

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
      console.log(markupData[locatorCode])
      console.log("Saving markup data:", markupData[locatorCode])

      const flightKeys = [];
      const optionalKeys = [];

      for (const key of Object.keys(markupData[locatorCode] || {})) {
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

      const optionalData = optionalKeys.length > 0
        ? optionalKeys.map(optionalKey => ({
            id: optionalKey.split("optional_")[1],
            value: markupData[locatorCode][optionalKey],
          }))
        : null;
      console.log("Flight Data:", flightData);
      console.log("Optional Service Data:", optionalData);
      // const respCreateReservation = JSON.parse(sessionStorage.getItem("respCreateReservation") || "{}")
      // console.log("Booking respCreateReservation:", respCreateReservation)
      const respCreateReservation = {
        searchId: searchRequestId
      }
      const requestData = {
        flights: flightData,
        optionals: optionalData,
        bookingContext,
        respCreateReservation: respCreateReservation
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

  const generateFlightInvoicePDF = async (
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
    const loadingKey = `${locatorCode}_download`;
    setButtonLoading(prev => ({ ...prev, [loadingKey]: true }));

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
                  <span>${gdspnr || ""}</span>
                </div>
                <div>
                  <span>Airline PNR:</span>
                  <span>${airlinepnr || ""}</span>
                </div>
              </div>
            </div>

            <!-- Billing Information -->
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
                  <p><strong>${bookingTravelers[0]?.FirstName || ""} ${bookingTravelers[0]?.LastName || ""}</strong></p>
                  <p><strong>Email:</strong> ${bookingTravelers[0]?.EmailID?.[0]?.EmailID|| ""}</p>
                  <p><strong>Phone:</strong> ${bookingTravelers[0]?.PhoneNumber?.[0]?.PhoneNumber || ""}</p>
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
              ${bookingTravelers
                  .map(
                    (traveler) => `
                  <tr>
                  <td>${traveler?.Prefix || ""} ${traveler?.FirstName || ""} ${traveler?.LastName || ""}</td>
                  <td>${traveler?.EmailID?.[0]?.EmailID|| ""}</td>
                  <td>${traveler?.PhoneNumber?.[0]?.PhoneNumber || ""}</td>
                  <td>${traveler?.TravelerType || "Adult"}</td>
                </tr>
                `,
                  )
                  .join("")}            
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

                  pricingInfo = pricingInfos.find((p) =>
                    p?.PassengerTypeList.find((pt) => pt.Code === travelerType && pt?.BookingTravelerRef === traveler?.Key)
                  )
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
                    <td>${traveler.FirstName} ${traveler.LastName}</td>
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
                      <td>${service?.ServiceInfo?.["common_v52_0:Description"] || ""}</td>
                      <td>${service?.TotalPrice || ""}</td>
                      <td>INR${service?.SellPrice || "0.00"}</td>
                    </tr>
                  `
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
          </div> <!-- ✅ close .content -->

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
        </body>
        </html>`;
    const element = document.createElement("div")
    element.innerHTML = htmlContent

    const opt = {
      margin: 2,
      filename: `pnr_confirmation_${bookingTravelers[0]?.FirstName}_${locatorCode || "unknown"}.pdf`,
      image: { type: "jpeg", quality: 1 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    }
    await html2pdf().set(opt).from(element).save()
    setButtonLoading(prev => ({ ...prev, [loadingKey]: false }));
  }

  const generateFlightInvoicePDFNoPrice = async (
    recordData,
    locatorCode,
    bookingTravelers,
    segments,
    gdspnr,
    airlinepnr,
    optionalServices,
  ) => {
     const loadingKey = `${locatorCode}_download_noprice`;
     setButtonLoading(prev => ({ ...prev, [loadingKey]: true }));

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
                  <span>${gdspnr || ""}</span>
                </div>
                <div>
                  <span>Airline PNR:</span>
                  <span>${airlinepnr || ""}</span>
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
                    <p><strong>${bookingTravelers[0]?.FirstName || ""} ${bookingTravelers[0]?.LastName || ""}</strong></p>
                    <p><strong>Email:</strong> ${bookingTravelers[0]?.EmailID?.[0]?.EmailID|| ""}</p>
                    <p><strong>Phone:</strong> ${bookingTravelers[0]?.PhoneNumber?.[0]?.PhoneNumber || ""}</p>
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
                ${bookingTravelers
                    .map(
                      (traveler) => `
                    <tr>
                    <td>${traveler?.Prefix || ""} ${traveler?.FirstName || ""} ${traveler?.LastName || ""}</td>
                    <td>${traveler?.EmailID?.[0]?.EmailID|| ""}</td>
                    <td>${traveler?.PhoneNumber?.[0]?.PhoneNumber || ""}</td>
                    <td>${traveler?.TravelerType || "Adult"}</td>
                  </tr>
                  `,
                    )
                    .join("")}            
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
                        <td>${service?.ServiceInfo?.["common_v52_0:Description"] || ""}</td>                       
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

    const element = document.createElement("div")
    element.innerHTML = htmlContent

    const opt = {
      margin: 2,
      filename: `pnr_confirmation_${bookingTravelers[0]?.FirstName}_${locatorCode || "unknown"}.pdf`,
      image: { type: "jpeg", quality: 1 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    }

    await html2pdf().set(opt).from(element).save()
    setButtonLoading(prev => ({ ...prev, [loadingKey]: false }));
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
    const loadingKey = `${locatorCode}_send_accounts`;
    setButtonLoading(prev => ({ ...prev, [loadingKey]: true }));

    // Generate HTML content (your existing code)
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
                  <span>${gdspnr || ""}</span>
                </div>
                <div>
                  <span>Airline PNR:</span>
                  <span>${airlinepnr || ""}</span>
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
                    <p><strong>${bookingTravelers[0]?.FirstName || ""} ${bookingTravelers[0]?.LastName || ""}</strong></p>
                    <p><strong>Email:</strong> ${bookingTravelers[0]?.EmailID?.[0]?.EmailID|| ""}</p>
                    <p><strong>Phone:</strong> ${bookingTravelers[0]?.PhoneNumber?.[0]?.PhoneNumber || ""}</p>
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
                ${bookingTravelers
                    .map(
                      (traveler) => `
                    <tr>
                    <td>${traveler?.Prefix || ""} ${traveler?.FirstName || ""} ${traveler?.LastName || ""}</td>
                    <td>${traveler?.EmailID?.[0]?.EmailID|| ""}</td>
                    <td>${traveler?.PhoneNumber?.[0]?.PhoneNumber || ""}</td>
                    <td>${traveler?.TravelerType || "Adult"}</td>
                  </tr>
                  `,
                    )
                    .join("")}            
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

                    pricingInfo = pricingInfos.find((p) =>
                      p?.PassengerTypeList.find((pt) => pt.Code === travelerType && pt?.BookingTravelerRef === traveler?.Key)
                    )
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
                      <td>${traveler.FirstName} ${traveler.LastName}</td>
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
                    </tr>
                  </thead>
                  <tbody>
                    ${optionalServices
                      .map(
                        (service) => `
                      <tr>
                        <td>${service?.ServiceInfo?.["common_v52_0:Description"] || ""}</td>
                        <td>${service?.TotalPrice || ""}</td>
                      </tr>
                    `,
                      )
                      .join("")}
                    <tr>
                      <td>Total Services</td>
                      <td>${optionalServiceTotal?.TotalPrice || ""}</td>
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
      setButtonLoading(prev => ({ ...prev, [loadingKey]: false }));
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
      setButtonLoading(prev => ({ ...prev, [loadingKey]: false }));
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
    const loadingKey = `${locatorCode}_send_client`;
    setButtonLoading(prev => ({ ...prev, [loadingKey]: true }));

    // Generate HTML content (your existing code)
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
                  <span>${gdspnr || ""}</span>
                </div>
                <div>
                  <span>Airline PNR:</span>
                  <span>${airlinepnr || ""}</span>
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
                    <p><strong>${bookingTravelers[0]?.FirstName || ""} ${bookingTravelers[0]?.LastName || ""}</strong></p>
                    <p><strong>Email:</strong> ${bookingTravelers[0]?.EmailID?.[0]?.EmailID|| ""}</p>
                    <p><strong>Phone:</strong> ${bookingTravelers[0]?.PhoneNumber?.[0]?.PhoneNumber || ""}</p>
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
                ${bookingTravelers
                    .map(
                      (traveler) => `
                    <tr>
                    <td>${traveler?.Prefix || ""} ${traveler?.FirstName || ""} ${traveler?.LastName || ""}</td>
                    <td>${traveler?.EmailID?.[0]?.EmailID|| ""}</td>
                    <td>${traveler?.PhoneNumber?.[0]?.PhoneNumber || ""}</td>
                    <td>${traveler?.TravelerType || "Adult"}</td>
                  </tr>
                  `,
                    )
                    .join("")}            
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
                        <td>${service?.ServiceInfo?.["common_v52_0:Description"] || ""}</td>                       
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
      setButtonLoading(prev => ({ ...prev, [loadingKey]: false }));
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
      setButtonLoading(prev => ({ ...prev, [loadingKey]: false }));
    }      
  };

  const MarkupInput = ({ pricingKey, label, category, baseAmount, icon: Icon, locatorCode, sellPrice}) => {
    const [inputError, setInputError] = useState("");

    const handleInputChange = (e) => {
      const value = e.target.value;
      const numValue = Number.parseFloat(value.replace(/[^0-9.]/g, "")) || 0;

      if (numValue < baseAmount) {
        setInputError(`Sell price must be at least ₹${baseAmount.toLocaleString()}`);
      } else {
        setInputError("");
      }

      handleMarkupChange(pricingKey, locatorCode, category, value);
    };

    const isDisabled = isMarkupSaved[locatorCode]?.[pricingKey] ?? false;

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
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Purchase Price
            </label>
            <div className="px-3 py-2 bg-blue-50 border border-blue-200 rounded-md text-sm font-medium text-blue-700">
              ₹{baseAmount.toLocaleString()}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Sell Price
            </label>
            <div className="relative">
            <input
              type="text"
              min={baseAmount}
              step="0.01"
              value={markupData[locatorCode]?.[category] ?? (sellPrice > 0 ? sellPrice : '')}
              placeholder={baseAmount.toLocaleString()}
              onChange={handleInputChange}
              disabled={isMarkupSaved[locatorCode]?.[pricingKey] ?? false} // ✅ disable only after Save button
              className={`w-full px-3 py-2 border ${
                inputError ? "border-red-500" : "border-gray-300"
              } rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                isMarkupSaved[locatorCode]?.[pricingKey] ? "bg-gray-100 cursor-not-allowed" : ""
              }`}
            />

              {inputError && (
                <div className="absolute -bottom-6 text-xs text-red-500">
                  {inputError}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  function getTravelerTickets(travelerKey, tickets) {
    return tickets.filter(ticket => ticket.BookingTravelerRef === travelerKey);
  }

  const handleSendEmail = async () => {
    const loadingKey = `${searchRequestId}_send_csv`;
    setButtonLoading(prev => ({ ...prev, [loadingKey]: true }));

    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      toast.error("Please enter a valid email address.");
      setButtonLoading(prev => ({ ...prev, [loadingKey]: false }));
      return;
    }

    try {
      const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}");

      if (!staff?.staffId) {
        toast.error("Staff information not found. Please log in again.");
        setButtonLoading(prev => ({ ...prev, [loadingKey]: false }));
        return;
      }

      const response = await axios.post(
        `${API_URL}/bookings/staff/${staff.staffId}/send-csv-email`,
        {
          searchRequestIds: [searchRequestId],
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
    } finally {
      setButtonLoading(prev => ({ ...prev, [loadingKey]: false }));
    }
  };

  {return (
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
            <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">
              Booking Confirmed!
            </h1>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Your flight reservation has been successfully processed.
              {universalRecords.length} booking(s) confirmed.
            </p>
          </div>

          {isUniversalRecord &&
            universalRecords.map((record, recordIndex) => {
              const locatorCode = record?.ProviderReservationInfo?.LocatorCode || `unknown_${recordIndex}`;
              const data = recordData[locatorCode] || {};
              const bookingTravelers = data.bookingTravelers || [];
              const segments = data.airSegments || [];
              const pricingInfo = data.pricingInfo || [];
              const optionalServices = data.optionalServices || [];
              const optionalServiceTotal = data.optionalServiceTotal || {};
              const airReservations = data.airReservations || [];
              const gdspnr = data.gdspnr || "";
              const airlinepnr = data.airlinepnr || "";

              let totalBase = 0;
              let totalTaxes = 0;
              let totalAmount = 0;

              airReservations.forEach((reservation) => {
                const pricingInfos = Array.isArray(
                  reservation?.["air:AirPricingInfo"]
                )
                  ? reservation["air:AirPricingInfo"]
                  : [reservation["air:AirPricingInfo"]];
                pricingInfos.forEach((pricing) => {
                  totalBase += parseFloat(
                    pricing?.BasePrice?.replace("INR", "") || 0
                  );
                  totalTaxes += parseFloat(
                    pricing?.Taxes?.replace("INR", "") || 0
                  );
                  totalAmount += parseFloat(
                    pricing?.TotalPrice?.replace("INR", "") || 0
                  );
                });
              });
              
              const bookingTravelerscard = bookingTravelers.map((traveler, idx) => {
                const travelerType = traveler?.TravelerType || "ADT";
                const travelerName = typeof traveler.BookingTravelerName === "string" ? parseIfString(traveler.BookingTravelerName) : traveler.BookingTravelerName || {};
                const travelerAddress = typeof traveler.Address === "string" ? parseIfString(traveler.Address) : traveler.Address || {};
                const travelerSSR = Array.isArray(traveler.TravelerSSRList) ? traveler.TravelerSSRList : parseIfString(traveler.TravelerSSRList) || [];
                const travelerEmail = traveler.EmailID ? Array.isArray(traveler.EmailID) ? traveler.EmailID[0] : traveler.EmailID : traveler.Email ? Array.isArray(traveler.Email) ? traveler.Email[0]?.EmailID : traveler.Email?.EmailID : null;
                const travelerPhone = traveler.PhoneNumber ? Array.isArray(traveler.PhoneNumber) ? traveler.PhoneNumber[0]?.Number : traveler.PhoneNumber?.Number : null;                
                const travelerTickets = getTravelerTickets(traveler?.Key, tickets);
                let travelerPricing = pricingInfo.find((p) => p?.PassengerTypeList.find((pt) =>  pt?.Code === travelerType && pt.BookingTravelerRef === traveler?.Key)) || {};
                const category = `flight_${travelerPricing.Key}`;
                const TotalPrice = parseFloat(travelerPricing?.TotalPrice?.replace("INR", "") || 0);
                const BasePrice = parseFloat(travelerPricing?.BasePrice?.replace("INR", "") || 0);
                const Taxes = parseFloat(travelerPricing?.Taxes?.replace("INR", "") || 0);
                const baseAmount = parseFloat(travelerPricing?.TotalPrice?.replace("INR", "") || 0)
                const label = `Flight Price for ${traveler?.FirstName || ""} ${traveler?.LastName || ""}`              
                
                const uniquePricing = [];
                const pricingCounts = {};
                const travelerPricingMap = {};
                travelerPricingMap[traveler.Key || `key_${recordIndex}`] = travelerPricing;
                if (!uniquePricing.find(up => up.Key === travelerPricing.Key)) {
                  uniquePricing.push(travelerPricing);
                }
            
                const travelerTicketsMap = {};
                (tickets[locatorCode] || []).forEach(ticket => {
                  if (ticket.BookingTravelerRef) {
                    if (!travelerTicketsMap[ticket.BookingTravelerRef]) {
                      travelerTicketsMap[ticket.BookingTravelerRef] = [];
                    }
                    travelerTicketsMap[ticket.BookingTravelerRef].push(ticket);
                  }
                });

                const uploadedCount = Object.keys(uploadedImages).filter(k => k.startsWith(`${locatorCode}_`)).length;
                const allUploaded = uploadedCount >= bookingTravelers.length;

                const travelerServices = optionalServices.filter(service => service?.ServiceData?.BookingTravelerRef === traveler?.Key)                
                const travelerServicesTotalValue = travelerServices.reduce((sum, s) => {
                  const price = typeof s?.TotalPrice === "string" ? parseFloat(s.TotalPrice.replace("INR", "").trim()) || 0 : 0;
                  return sum + price;
                }, 0);

                return (        
                  <div key={idx} className="bg-white rounded-3xl shadow-xl mb-8 overflow-hidden border border-slate-200 print:shadow-none print:border-none print:mb-4" >                  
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

                    {travelerTickets.length > 0 && (
                    <div className="bg-gradient-to-r from-blue-300 to-indigo-400 text-white px-8 py-2">
                      <div className="flex flex-col justify-between items-end">
                        <div className="flex items-center">
                          <div>
                            <h2 className="text-xl font-bold">Ticket Number</h2>                       
                             {travelerTickets.map((ticket) => (
                                <p key={ticket.ticketId} className="text-blue-100">
                                  {ticket?.TicketNumber}
                                </p>
                              ))}                        
                          </div>
                        </div>
                      </div>
                    </div>
                    )} 

                    <div className="p-8 space-y-8">
                      {/* Corporate & Project Information Section */}
                      {(productionInfo || projectInfo) && (
                        <div className="bg-slate-50 rounded-2xl p-6">
                          <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <Building className="w-5 h-5 text-blue-600" />
                            </div>
                            <h3 className="text-2xl font-bold text-slate-800">Corporate & Project Information</h3>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex items-center gap-2">
                              <User className="w-5 h-5 text-blue-600" />
                              <span>Corporate Staff: {corporateStaff?.name || ""}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Mail className="w-5 h-5 text-blue-600" />
                              <span>Email: {corporateStaff?.email || ""}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Briefcase className="w-5 h-5 text-blue-600" />
                              <span>Production: {productionInfo?.name || ""}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Building className="w-5 h-5 text-blue-600" />
                              <span>Project: {projectInfo?.name || ""}</span>
                            </div>
                          </div>
                          {gstInfo && (
                            <div className="mt-4">
                              <div className="flex items-center gap-2 mb-2">
                                <Shield className="w-5 h-5 text-blue-600" />
                                <span>GST Number: {gstInfo.number}</span>
                              </div>
                              <div className="flex items-center gap-2 mb-2">
                                <Building className="w-5 h-5 text-blue-600" />
                                <span>Company Name: {gstInfo.companyName}</span>
                              </div>
                              <div className="flex items-center gap-2 mb-2">
                                <MapPin className="w-5 h-5 text-blue-600" />
                                <span>GST Address: {gstInfo.address}</span>
                              </div>
                              <div className="flex items-center gap-2 mb-2">
                                <Mail className="w-5 h-5 text-blue-600" />
                                <span>GST Email: {gstInfo.email}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Phone className="w-5 h-5 text-blue-600" />
                                <span>GST Phone: {gstInfo.phone}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      )}                    
        
                      <div className="bg-slate-50 rounded-2xl p-6">                    
                        <div className="flex items-center gap-3 mb-6">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="w-5 h-5 text-blue-600" />
                          </div>
                          <h3 className="text-2xl font-bold text-slate-800">Passenger Information</h3>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full bg-white rounded-xl border border-slate-200">
                            <thead className="bg-slate-50">
                              <tr>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Full Name</th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Contact Number</th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Email Address</th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Passenger Type</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">                           
                              <tr key={idx} className="hover:bg-slate-50">
                                <td className="px-6 py-4 font-semibold text-slate-800">
                                  {traveler?.Prefix || ""} {traveler?.FirstName || ""} {traveler?.LastName || ""}
                                </td>
                                <td className="px-6 py-4 text-slate-600">
                                  {travelerPhone || "No phone available"}
                                </td>
                                <td className="px-6 py-4 text-slate-600">
                                  {travelerEmail?.EmailID || "No email available"}
                                </td>
                                <td className="px-6 py-4">
                                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                                    {traveler?.TravelerType || "ADT"}
                                  </span>
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>                          
                      </div> 

                      <div className="bg-gradient-to-r my-3 from-emerald-50 to-teal-50 rounded-xl p-6 border border-emerald-200">
                        <div className="flex items-center gap-3 mb-6">
                          <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                            <CreditCard className="w-5 h-5 text-emerald-600" />
                          </div>
                          <h3 className="text-2xl font-bold text-slate-800">Pricing Details</h3>
                        </div>

                        <div className="grid md:grid-cols-3 gap-6">
                          <div className="bg-white rounded-xl p-4 border border-emerald-200">
                            <p className="text-sm text-slate-500 mb-1">Base Price</p>
                            <p className="text-xl font-bold text-slate-800">INR{BasePrice.toFixed(2)}</p>
                          </div>
                          <div className="bg-white rounded-xl p-4 border border-emerald-200">
                            <p className="text-sm text-slate-500 mb-1">Taxes & Fees</p>
                            <p className="text-xl font-bold text-slate-800"> INR{Taxes.toFixed(2)}</p>
                          </div>
                          <div className="bg-white rounded-xl p-4 border border-emerald-200">
                            <p className="text-sm text-slate-500 mb-1">Total Amount</p>
                            <p className="text-2xl font-bold text-emerald-600"> INR{TotalPrice.toFixed(2)}</p>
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
                                        "/placeholder.svg?height=40&width=40&text=" + (segment?.Carrier || "")
                                      }
                                      alt={`${segment?.Carrier}`}
                                      className="object-contain"
                                      onError={(e) => {
                                        e.target.src =
                                          "/placeholder.svg?height=40&width=40&text=" + (segment?.Carrier || "")
                                      }}
                                    />
                                  </div>
                                  <div>
                                    <p className="text-lg font-bold text-slate-800">
                                      {segment?.Carrier || ""} {segment?.FlightNumber || ""}
                                    </p>
                                    <p className="text-slate-600">
                                      {segment?.Origin || ""} → {segment?.Destination || ""}
                                    </p>
                                  </div>
                                </div>

                                <div className="bg-white rounded-lg px-4 py-2 border border-blue-200">
                                  <p className="text-sm text-slate-500">Seat</p>
                                  <p className="font-semibold text-slate-800">
                                    {getSeatForSegment(segment?.Key, data.freeSeats, travelerServices)}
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
                                      {segment?.Carrier || ""} {segment?.FlightNumber || ""}
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 text-slate-600">
                                    {segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : ""}
                                  </td>
                                  <td className="px-6 py-4 text-slate-600">
                                    {segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : ""}
                                  </td>
                                  <td className="px-6 py-4 text-slate-600">{segment?.TravelTime || ""} min</td>
                                  <td className="px-6 py-4">
                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                                      {segment?.CabinClass || ""}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>  
                                              
                      {travelerServices.length > 0 && (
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
                                      {service?.ServiceInfo?.["common_v52_0:Description"] || ""}
                                    </td>
                                    <td className="px-6 py-4 text-right font-semibold text-slate-800">
                                      {service?.TotalPrice || ""}
                                    </td>
                                  </tr>
                                ))}
                                <tr className="bg-slate-50 font-semibold">
                                  <td className="px-6 py-4 text-slate-800">Total Services</td>
                                  <td className="px-6 py-4 text-right text-slate-800">
                                    INR{travelerServicesTotalValue || ""}
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )} 
                    </div>                        
                  </div>
                );
              });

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
                          let travelerPricing = pricingInfo.find((p) => p?.PassengerTypeList.find((pt) =>  pt?.Code === travelerType && pt.BookingTravelerRef === traveler?.Key)) || {};
                          const category = `flight_${travelerPricing.Key}`;
                          const TotalPrice = parseFloat(travelerPricing?.TotalPrice?.replace("INR", "") || 0);
                          const BasePrice = parseFloat(travelerPricing?.BasePrice?.replace("INR", "") || 0);
                          const Taxes = parseFloat(travelerPricing?.Taxes?.replace("INR", "") || 0);
                          const baseAmount = parseFloat(travelerPricing?.TotalPrice?.replace("INR", "") || 0)
                          const label = `Flight Price for ${traveler?.FirstName || ""} ${traveler?.LastName || ""}`  
                          const sellPrice =  travelerPricing?.SellPrice || 0
                          return (
                            <MarkupInput key={category} label={label} category={category} baseAmount={baseAmount} icon={Plane} locatorCode={locatorCode} sellPrice={sellPrice}/>
                          )
                        })}

                        {optionalServices.map((service, idx) => {
                          const baseAmount = parseFloat(service.TotalPrice?.replace("INR", "") || 0)
                          const label = service?.ServiceInfo?.["common_v52_0:Description"] || "Additional Service"
                          const category = `optional_${service.Key || idx}`
                          const sellPrice =  service?.SellPrice || 0
                          return (
                            <MarkupInput key={category} label={label} category={category} baseAmount={baseAmount} icon={Gift} locatorCode={locatorCode} sellPrice={sellPrice}/>
                          )
                        })}
                      </div>

                      <button
                        onClick={() => handleSaveMarkup(locatorCode)}
                        disabled={isLoading} //|| isMarkupSaved[locatorCode] || Object.keys(markupData[locatorCode] || {}).length < (bookingTravelers.length + optionalServices.length)
                        className="w-full mt-4 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-medium py-3 rounded-lg transition duration-300 flex items-center justify-center">
                        <Save className="w-4 h-4 mr-2" />
                        {isLoading ? "Saving..." : "Save Settings"}
                      </button>

                     <div className="mt-4 bg-white rounded-xl p-6 border border-purple-200">
                       {(uploadedImages[locatorCode] || recordData[locatorCode]?.UploadImageDocumentUrl) && (
                            <div className="mt-4">
                              <p className="text-sm text-green-600 mb-2">
                                Image uploaded to: {uploadedImages[locatorCode] || recordData[locatorCode]?.UploadImageDocumentUrl}
                              </p>
                              <img
                                src={uploadedImages[locatorCode] || recordData[locatorCode]?.UploadImageDocumentUrl}
                                alt="Uploaded Document"
                                className="max-w-full h-auto rounded-md border border-gray-200"
                                onError={(e) => {
                                  e.target.src = "/placeholder.svg?height=200&width=200&text=Image+Not+Found"
                                }} />
                            </div>
                          )}</div>

                      {isMarkupSaved[locatorCode] && (
                        <div className="mt-4 bg-white rounded-xl p-6 border border-purple-200">
                          <div className="flex items-center gap-3 mb-4">
                            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                              <Award className="w-4 h-4 text-purple-600" />
                            </div>
                            <h4 className="text-lg font-semibold text-slate-800">Upload Supporting Document</h4>
                          </div>
                          <div className="flex flex-col md:flex-row gap-4">
                            <input type="file" accept="image/*" onChange={(e) => handleImageChange(locatorCode, e)}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"/>
                            <button
                              onClick={() => handleUploadImage(locatorCode)}
                              disabled={isUploading[locatorCode] || !imageFiles[locatorCode]}
                              className={`px-6 py-2 text-white rounded-md transition ${
                                isUploading[locatorCode] || !imageFiles[locatorCode]
                                  ? 'bg-gray-400 cursor-not-allowed'
                                  : 'bg-purple-600 hover:bg-purple-700'
                              }`} >
                              {isUploading[locatorCode] ? 'Uploading...' : 'Upload Image'}
                            </button>
                          </div>
                        
                        </div>
                      )}
                    </div>

                    <div className="bg-slate-50 p-6 print:hidden">
                      <div className="flex flex-wrap gap-4 justify-center">                   
                        <button 
                         onClick={() => generateFlightInvoicePDF(recordData, locatorCode, bookingTravelers, segments,
                          gdspnr, airlinepnr,  airReservations, optionalServices, optionalServiceTotal)
                          }
                          disabled={!uploadedImages[locatorCode] || buttonLoading[`${locatorCode}_download`]}
                          className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!uploadedImages[locatorCode] || buttonLoading[`${locatorCode}_download`] ? "bg-slate-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"}`} >
                          {buttonLoading[`${locatorCode}_download`] ? (
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : ( <Download className="w-5 h-5" /> )}
                          {buttonLoading[`${locatorCode}_download`] ? "Downloading..." : "Download PDF"}
                        </button>
                        <button
                          onClick={() => generateFlightInvoicePDFNoPrice(recordData, locatorCode, bookingTravelers, segments, gdspnr, airlinepnr, optionalServices)}
                          disabled={!uploadedImages[locatorCode] || buttonLoading[`${locatorCode}_download_noprice`]}
                          className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!uploadedImages[locatorCode] || buttonLoading[`${locatorCode}_download_noprice`] ? "bg-slate-400 cursor-not-allowed" : "bg-teal-600 hover:bg-teal-700"}`} >
                          {buttonLoading[`${locatorCode}_download_noprice`] ? (
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <Download className="w-5 h-5" />
                          )}
                          {buttonLoading[`${locatorCode}_download_noprice`] ? "Downloading..." : "Download PDF (No Price)"}
                        </button>
                        <button
                          onClick={() => handleSendToWhatsAppGroup(locatorCode)}
                          disabled={!uploadedImages[locatorCode] || buttonLoading[`${locatorCode}_whatsapp`]}
                          className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!uploadedImages[locatorCode] || buttonLoading[`${locatorCode}_whatsapp`] ? "bg-slate-400 cursor-not-allowed" : "bg-green-600 hover:bg-green-700"}`}>
                          {buttonLoading[`${locatorCode}_whatsapp`] ? (
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <Share2 className="w-5 h-5" />
                          )}
                          {buttonLoading[`${locatorCode}_whatsapp`] ? "Sending..." : "Send to WhatsApp Group"}
                        </button>
                        <button
                          onClick={handlePrintTicket}
                          disabled={!uploadedImages[locatorCode]}
                          className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-slate-600 hover:bg-slate-700"}`} >
                          <Printer className="w-5 h-5" />
                          Print Ticket
                        </button>
                        <button
                          onClick={() => handleAirTicketing(locatorCode)}
                          disabled={isGenerating[locatorCode] || !uploadedImages[locatorCode] || (tickets?.length > 0)}
                          className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                            isGenerating[locatorCode] || !uploadedImages[locatorCode] || (tickets?.length > 0) ? "bg-slate-400 cursor-not-allowed" : "bg-purple-600 hover:bg-purple-700"
                          }`} >
                          {isGenerating[locatorCode] ? (
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <Plane className="w-5 h-5" />
                          )}
                          {isGenerating[locatorCode] ? "Generating..." : "Generate Ticket"}
                        </button>                        
                        {/* <button
                          onClick={handleSendEmail}
                          disabled={!uploadedImages?.[locatorCode] || buttonLoading[`${searchRequestId}_send_csv`]}
                          className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                            !uploadedImages?.[locatorCode] || buttonLoading[`${searchRequestId}_send_csv`]
                              ? "bg-slate-400 cursor-not-allowed"
                              : "bg-yellow-600 hover:bg-yellow-700"
                          }`} >
                          {buttonLoading[`${searchRequestId}_send_csv`] ? (
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <Mail className="w-5 h-5" />
                          )}
                          {buttonLoading[`${searchRequestId}_send_csv`] ? "Sending..." : "Send CSV Email To Accounts"}
                        </button> */}
                        <button
                          onClick={() =>sendFlightInvoicePDF(recordData, locatorCode, bookingTravelers, segments, gdspnr, airlinepnr, airReservations, optionalServices,optionalServiceTotal)}
                          disabled={!uploadedImages[locatorCode] || buttonLoading[`${locatorCode}_send_accounts`]}
                          className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!uploadedImages[locatorCode] || buttonLoading[`${locatorCode}_send_accounts`] ? "bg-slate-400 cursor-not-allowed" : "bg-teal-600 hover:bg-teal-700"}`}>
                          {buttonLoading[`${locatorCode}_send_accounts`] ? (
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <FileText className="w-5 h-5" />
                          )}
                          {buttonLoading[`${locatorCode}_send_accounts`] ? "Sending..." : "Send PDF Email To Accounts"}
                        </button>
                        <button
                          onClick={() => { 
                            setModalData({ recordData, locatorCode, bookingTravelers, segments, gdspnr, airlinepnr, optionalServices})
                            setEmailModalOpen(true)}}
                          disabled={!uploadedImages[locatorCode]}
                          className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                            !uploadedImages[locatorCode]
                              ? "bg-slate-400 cursor-not-allowed"
                              : "bg-teal-600 hover:bg-teal-700"
                          }`} >
                          <FileText className="w-5 h-5" />
                          Send PDF Email To Client
                        </button>
                        <div className="relative group">
                          <button
                            onClick={() => handleAirCancelTicketingReq(locatorCode)}
                            disabled={data.isCancelled || data.isCancelling || !uploadedImages[locatorCode] || segments.every(seg => new Date(seg.DepartureTime) < new Date())}
                            className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                              data.isCancelled || data.isCancelling || !uploadedImages[locatorCode] || segments.every(seg => new Date(seg.DepartureTime) < new Date()) ? "bg-slate-400 cursor-not-allowed" : "bg-red-600 hover:bg-red-700"
                            }`} >
                            {data.isCancelling ? (
                              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <XCircle className="w-5 h-5" />
                            )}
                            {data.isCancelling ? "Cancelling..." : "Cancel Booking"}
                          </button>
                          {data.isCancelled && (
                            <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 hidden group-hover:block">
                              <div className="bg-slate-800 text-white text-sm px-3 py-2 rounded-lg whitespace-nowrap">
                                Booking already cancelled
                                <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-800"></div>
                              </div>
                            </div>
                          )}
                          {segments.every(seg => new Date(seg.DepartureTime) < new Date()) && (
                            <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 hidden group-hover:block">
                              <div className="bg-slate-800 text-white text-sm px-3 py-2 rounded-lg whitespace-nowrap">
                                Flight has already departed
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
                disabled={buttonLoading[`${modalData?.locatorCode}_send_client`]}
                className={`flex-1 flex items-center justify-center gap-2 
                  ${
                    buttonLoading[`${modalData?.locatorCode}_send_client`]
                      ? "bg-slate-400 cursor-not-allowed"
                      : "bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800"
                  } 
                  text-white px-6 py-3 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold`}
                 >
                {buttonLoading[`${modalData?.locatorCode}_send_client`] ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Mail className="w-4 h-4" />
                )}
                {buttonLoading[`${modalData?.locatorCode}_send_client`] ? "Sending..." : "Send"}
              </button>

            </div>
          </div>
        </div>
      )}
    </div>
  );}
}

export default CorperateImportPNRAddMarkUp



  // <!-- Total Section -->
  //             <div class="total-section">
  //               ${(() => {
  //                 const travelerType = bookingTravelers[0]?.TravelerType || "ADT"
  //                 let pricingInfo = null
  //                 console.log(bookingTravelers)
  //                 console.log(airReservations)
  //                 for (const reservation of airReservations) {
  //                   const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
  //                     ? reservation["air:AirPricingInfo"]
  //                     : reservation?.["air:AirPricingInfo"]
  //                       ? [reservation["air:AirPricingInfo"]]
  //                       : []
  //                       console.log(pricingInfos)
  //                     pricingInfo = pricingInfos.find((p) => p?.PassengerTypeList.find((pt) => pt.Code === travelerType))
  //                   if (pricingInfo) break
  //                 }
  //                 return `
  //                   <div>
  //                     <span>Total Amount</span>
  //                     <span>${pricingInfo?.TotalPrice || "INR0.00"}</span>
  //                   </div>
  //                   <div>
  //                     <span>No. of Travellers</span>
  //                     <span>${bookingTravelers.length}</span>
  //                   </div>
  //                   <div class="grand-total">
  //                     <span>Grand Total</span>
  //                     <span>${pricingInfo?.TotalPrice || "INR0.00"}</span>
  //                   </div>
  //                 `
  //               })()}
  //             </div>