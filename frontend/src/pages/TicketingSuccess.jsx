"use client"

import { useLocation, Link } from "react-router-dom"
import {
  CheckCircle2,
  Download,
  Printer,
  Share2,
  XCircle,
  Plane,
  Clock,
  MapPin,
  User,
  Mail,
  Phone,
  CreditCard,
} from "lucide-react"
import { useState, useEffect } from "react"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"
import urbaneLogo from "../assets/logo.png"
import { AirCancelTicketingReq, AirTicketingReq } from "../api/api"

const TicketingSuccess = () => {
  const location = useLocation()
  const { supplierLocatorCode, traceId } = location.state || {}
  const [universalRecords, setUniversalRecords] = useState([])
  const [recordData, setRecordData] = useState({})
  const [successMessage, setSuccessMessage] = useState("")
  const [isGenerating, setIsGenerating] = useState({})
  const [tickets, setTickets] = useState({})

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

      // Normalize response to always be an array
      const responseArray = Array.isArray(response) ? response : [response]
      
      // Extract UniversalRecords from each response
      const universalRecords = responseArray
        .map(res => res?.["UniversalRecordRetrieveRsp"]?.["universal:UniversalRecord"])
        .filter(Boolean)
      
      // Normalize UniversalRecords to always be an array
      const universalRecordArray = universalRecords.flatMap(record => 
        Array.isArray(record) ? record : [record]
      )

      if (universalRecordArray.length === 0) {
        console.error("No UniversalRecord found in response")
        setSuccessMessage("No booking data available.")
        return
      }

      setUniversalRecords(universalRecordArray)

      // Process each UniversalRecord
      const newRecordData = {}
      universalRecordArray.forEach(record => {

        const locatorCode = record?.LocatorCode
        const gdslocatorCode = record?.["universal:ProviderReservationInfo"]?.LocatorCode || "N/A"
        
        // Normalize AirReservation
        const airReservations = Array.isArray(record?.["air:AirReservation"])
          ? record["air:AirReservation"]
          : record?.["air:AirReservation"]
            ? [record["air:AirReservation"]]
            : []

        // Normalize BookingTraveler
        const travelers = Array.isArray(record?.["common_v52_0:BookingTraveler"])
          ? record["common_v52_0:BookingTraveler"]
          : record?.["common_v52_0:BookingTraveler"]
            ? [record["common_v52_0:BookingTraveler"]]
            : []

        // Normalize AirSeatAssignment
        const freeSeats = Array.isArray(record?.["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"])
          ? record["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"]
          : record?.["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"]
            ? [record["common_v52_0:BookingTraveler"]["common_v52_0:AirSeatAssignment"]]
            : []

        // Process Optional Services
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

  // const handleDownloadInvoice = (traveler, segments, locatorCode) => {
  //   const doc = new jsPDF()
  //   const imgWidth = 40
  //   const imgHeight = 20
  //   doc.addImage(urbaneLogo, "PNG", 10, 10, imgWidth, imgHeight)
  //   doc.setFontSize(24)
  //   doc.text("Urbane", 60, 20)
  //   doc.setFontSize(12)
  //   doc.text(`Invoice #${locatorCode || "N/A"}`, 180, 20, { align: "right" })
  //   doc.setFontSize(16)
  //   doc.text("PNR Confirmation", 10, 40)

  //   const travelerTable = [
  //     ["PNR", locatorCode || "N/A"],
  //     ["Issue Date", new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })],
  //     [
  //       "Passenger",
  //       traveler
  //         ? `${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${
  //             traveler?.["common_v52_0:BookingTravelerName"]?.First || ""
  //           } ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}`
  //         : "Unknown Traveler"
  //     ],
  //     ["Passenger Type", traveler?.TravelerType || "N/A"],
  //     ["Contact", traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"],
  //     ["Email", traveler?.["common_v52_0:Email"]?.EmailID || "N/A"]
  //   ]

  //   autoTable(doc, {
  //     startY: 50,
  //     head: [["Description", "Details"]],
  //     body: travelerTable,
  //     theme: "grid",
  //     styles: { fontSize: 10, cellPadding: 3 },
  //     headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255] }
  //   })

  //   doc.setFontSize(14)
  //   doc.text("Itinerary", 10, doc.lastAutoTable.finalY + 10)
  //   const itineraryTable = segments.map(segment => [
  //     `${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"} (${segment?.Origin || "N/A"} → ${segment?.Destination || "N/A"})`,
  //     getSeatForSegment(segment?.Key, recordData[locatorCode]?.freeSeats, recordData[locatorCode]?.optionalServices)
  //   ])

  //   autoTable(doc, {
  //     startY: doc.lastAutoTable.finalY + 15,
  //     head: [["Flight", "Seat"]],
  //     body: itineraryTable,
  //     theme: "grid",
  //     styles: { fontSize: 9, cellPadding: 3 },
  //     headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255] }
  //   })

  //   const username = traveler?.["common_v52_0:BookingTravelerName"]?.Last || "passenger"
  //   doc.save(`pnr_confirmation_${username}_${locatorCode || "unknown"}.pdf`)
  // }
  // const handleDownloadInvoice = (traveler, segments, locatorCode, gdspnr, airlinepnr, airReservations, optionalServices, optionalServiceTotal) => {
  //   const doc = new jsPDF()
  //   const pageWidth = doc.internal.pageSize.getWidth()
  //   const pageHeight = doc.internal.pageSize.getHeight()
  //   const margin = 10
  //   let currentY = margin

  //   // Header Section (Mimics JSX header with gradient and logo)
  //   doc.setFillColor(37, 99, 235) // Approx bg-blue-600
  //   doc.rect(0, 0, pageWidth, 50, 'F')
  //   doc.addImage(urbaneLogo, "PNG", margin, currentY, 40, 20)
  //   doc.setFontSize(24)
  //   doc.setTextColor(255, 255, 255)
  //   doc.text("Urbane", margin + 50, currentY + 15)
  //   doc.setFontSize(12)
  //   doc.text(`Invoice #${gdspnr || "N/A"}`, pageWidth - margin - 10, currentY + 15, { align: "right" })
  //   doc.setFontSize(16)
  //   doc.text("Flight Confirmation", margin, currentY + 35)
  //   currentY += 50

  //   // Booking Reference (GDS PNR and Airline PNR)
  //   doc.setFillColor(255, 255, 255, 0.1) // Approx bg-white/10
  //   // doc.roundedRect(pageWidth - 80 - margin, currentY, 80, 40, 5, 'F')
  //   doc.roundedRect(pageWidth - 80 - margin, currentY, 80, 40, 5, 5, 'F');
  //   doc.setFontSize(10)
  //   doc.setTextColor(147, 197, 253) // Approx text-blue-100
  //   doc.text("GDS PNR", pageWidth - 70 - margin, currentY + 10)
  //   doc.setFontSize(12)
  //   doc.setTextColor(255, 255, 255)
  //   doc.text(gdspnr || "N/A", pageWidth - 70 - margin, currentY + 18)
  //   doc.setFontSize(10)
  //   doc.setTextColor(147, 197, 253)
  //   doc.text("Airline PNR", pageWidth - 70 - margin, currentY + 28)
  //   doc.setFontSize(11)
  //   doc.setTextColor(255, 255, 255)
  //   doc.text(airlinepnr || "N/A", pageWidth - 70 - margin, currentY + 36)
  //   currentY += 50

  //   // Passenger Information Section
  //   doc.setFillColor(241, 245, 249) // Approx bg-slate-50
  //   doc.roundedRect(margin, currentY, pageWidth - 2 * margin, 80, 5, 5, 'F')    
  //   doc.setFillColor(191, 219, 254) // Approx bg-blue-100
  //   doc.circle(margin + 10, currentY + 15, 10, 'F')
  //   doc.setFontSize(14)
  //   doc.setTextColor(15, 23, 42) // Approx text-slate-800
  //   doc.text("Passenger Information", margin + 30, currentY + 18)
  //   currentY += 25

  //   const travelerTable = [
  //     ["Full Name", `${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}`],
  //     ["Contact Number", traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"],
  //     ["Email Address", traveler?.["common_v52_0:Email"]?.EmailID || "N/A"],
  //     ["Passenger Type", traveler?.TravelerType || "N/A"]
  //   ]

  //   autoTable(doc, {
  //     startY: currentY,
  //     head: [["Field", "Details"]],
  //     body: travelerTable,
  //     theme: "grid",
  //     styles: { fontSize: 8, cellPadding: 2, textColor: [15, 23, 42] },
  //     headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 8 },
  //     margin: { left: margin + 10, right: margin + 10 },
  //     tableWidth: pageWidth - 4 * margin
  //   })
  //   currentY = doc.lastAutoTable.finalY + 10

  //   // Flight Itinerary Section
  //   doc.setFillColor(219, 234, 254) // Approx bg-gradient-to-r from-blue-50
  //   doc.roundedRect(margin, currentY, pageWidth - 2 * margin, segments.length * 40 + 20, 5, 5, 'F')
  //   doc.setFillColor(224, 231, 255) // Approx bg-indigo-100
  //   doc.circle(margin + 10, currentY + 15, 10, 'F')
  //   doc.setFontSize(14)
  //   doc.setTextColor(15, 23, 42)
  //   doc.text("Flight Itinerary", margin + 30, currentY + 18)
  //   currentY += 25

  //   const itineraryTable = segments.map(segment => [
  //     `${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"} (${segment?.Origin || "N/A"} → ${segment?.Destination || "N/A"})`,
  //     getSeatForSegment(segment?.Key, recordData[locatorCode]?.freeSeats, recordData[locatorCode]?.optionalServices)
  //   ])

  //   autoTable(doc, {
  //     startY: currentY,
  //     head: [["Flight", "Seat"]],
  //     body: itineraryTable,
  //     theme: "grid",
  //     styles: { fontSize: 8, cellPadding: 2, textColor: [15, 23, 42] },
  //     headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 8 },
  //     margin: { left: margin + 10, right: margin + 10 },
  //     tableWidth: pageWidth - 4 * margin
  //   })
  //   currentY = doc.lastAutoTable.finalY + 10

  //   // Flight Schedule Section
  //   doc.setFillColor(241, 245, 249) // Approx bg-white for table
  //   doc.roundedRect(margin, currentY, pageWidth - 2 * margin, segments.length * 20 + 30, 5, 5, 'F')
  //   doc.setFillColor(167, 243, 208) // Approx bg-emerald-100
  //   doc.circle(margin + 10, currentY + 15, 10, 'F')
  //   doc.setFontSize(14)
  //   doc.setTextColor(15, 23, 42)
  //   doc.text("Flight Schedule", margin + 30, currentY + 18)
  //   currentY += 25

  //   const scheduleTable = segments.map(segment => [
  //     `${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"}`,
  //     segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A",
  //     segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A",
  //     `${segment?.TravelTime || "N/A"} min`,
  //     segment?.CabinClass || "N/A"
  //   ])

  //   autoTable(doc, {
  //     startY: currentY,
  //     head: [["Flight", "Departure", "Arrival", "Duration", "Class"]],
  //     body: scheduleTable,
  //     theme: "grid",
  //     styles: { fontSize: 7, cellPadding: 2, textColor: [15, 23, 42] },
  //     headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 7 },
  //     margin: { left: margin + 10, right: margin + 10 },
  //     tableWidth: pageWidth - 4 * margin
  //   })
  //   currentY = doc.lastAutoTable.finalY + 10

  //   // Pricing Details Section
  //   doc.setFillColor(204, 251, 241) // Approx bg-gradient-to-r from-emerald-50
  //   doc.roundedRect(margin, currentY, pageWidth - 2 * margin, 60, 5, 5, 'F')
  //   doc.setFillColor(167, 243, 208) // Approx bg-emerald-100
  //   doc.circle(margin + 10, currentY + 15, 10, 'F')
  //   doc.setFontSize(14)
  //   doc.setTextColor(15, 23, 42)
  //   doc.text("Pricing Details", margin + 30, currentY + 18)
  //   currentY += 25

  //   const pricingTable = [
  //     ["Base Price", airReservations[0]?.["air:AirPricingInfo"]?.BasePrice || "N/A"],
  //     ["Taxes & Fees", airReservations[0]?.["air:AirPricingInfo"]?.Taxes || "N/A"],
  //     ["Total Amount", airReservations[0]?.["air:AirPricingInfo"]?.TotalPrice || "N/A"]
  //   ]

  //   autoTable(doc, {
  //     startY: currentY,
  //     head: [["Description", "Amount"]],
  //     body: pricingTable,
  //     theme: "grid",
  //     styles: { fontSize: 8, cellPadding: 2, textColor: [15, 23, 42] },
  //     headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255], fontSize: 8 }, // Approx bg-emerald-600
  //     margin: { left: margin + 10, right: margin + 10 },
  //     tableWidth: pageWidth - 4 * margin
  //   })
  //   currentY = doc.lastAutoTable.finalY + 10

  //   // Additional Services Section (Conditional)
  //   if (optionalServices.length > 0) {
  //     doc.setFillColor(241, 245, 249) // Approx bg-white
  //     doc.roundedRect(margin, currentY, pageWidth - 2 * margin, optionalServices.length * 20 + 30, 5, 5, 'F')
  //     doc.setFillColor(221, 214, 254) // Approx bg-purple-100
  //     doc.circle(margin + 10, currentY + 15, 10, 'F')
  //     doc.setFontSize(14)
  //     doc.setTextColor(15, 23, 42)
  //     doc.text("Additional Services", margin + 30, currentY + 18)
  //     currentY += 25

  //     const servicesTable = optionalServices.map(service => [
  //       service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A",
  //       service?.TotalPrice || "N/A"
  //     ])
  //     servicesTable.push(["Total Services", optionalServiceTotal?.TotalPrice || "N/A"])

  //     autoTable(doc, {
  //       startY: currentY,
  //       head: [["Service", "Price"]],
  //       body: servicesTable,
  //       theme: "grid",
  //       styles: { fontSize: 7, cellPadding: 2, textColor: [15, 23, 42] },
  //       headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 7 },
  //       margin: { left: margin + 10, right: margin + 10 },
  //       tableWidth: pageWidth - 4 * margin
  //     })
  //     currentY = doc.lastAutoTable.finalY + 10
  //   }

  //   const username = traveler?.["common_v52_0:BookingTravelerName"]?.Last || "passenger"
  //   doc.save(`pnr_confirmation_${username}_${locatorCode || "unknown"}.pdf`)
  // }

  const generateFlightInvoicePDF = (recordData, locatorCode, traveler, segments, gdspnr, airlinepnr, airReservations, optionalServices, optionalServiceTotal) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 10;
    let currentY = margin;

    // Header Section: Logo, Title, and PNRs
    doc.setFillColor(37, 99, 235); // bg-blue-600
    doc.rect(0, 0, pageWidth, 50, 'F');
    doc.addImage(urbaneLogo, "PNG", margin, currentY, 40, 20);
    doc.setFontSize(24);
    doc.setTextColor(255, 255, 255);
    doc.text("Urbane", margin + 50, currentY + 15);
    doc.setFontSize(12);
    doc.text(`Invoice #${gdspnr || "N/A"}`, pageWidth - margin - 10, currentY + 15, { align: "right" });
    doc.setFontSize(16);
    doc.text("Flight Confirmation", margin, currentY + 35);
    currentY += 50;

    // Booking Reference (GDS PNR and Airline PNR)
    doc.setFillColor(255, 255, 255, 0.1); // bg-white/10
    doc.roundedRect(pageWidth - 80 - margin, currentY, 80, 40, 5, 5, 'F');
    doc.setFontSize(10);
    doc.setTextColor(147, 197, 253); // text-blue-100
    doc.text("GDS PNR", pageWidth - 70 - margin, currentY + 10);
    doc.setFontSize(12);
    doc.setTextColor(255, 255, 255);
    doc.text(gdspnr || "N/A", pageWidth - 70 - margin, currentY + 18);
    doc.setFontSize(10);
    doc.setTextColor(147, 197, 253);
    doc.text("Airline PNR", pageWidth - 70 - margin, currentY + 28);
    doc.setFontSize(11);
    doc.setTextColor(255, 255, 255);
    doc.text(airlinepnr || "N/A", pageWidth - 70 - margin, currentY + 36);
    currentY += 50;

    // Passenger Information Section
    doc.setFillColor(241, 245, 249); // bg-slate-50
    doc.roundedRect(margin, currentY, pageWidth - 2 * margin, 80, 5, 5, 'F');
    doc.setFillColor(191, 219, 254); // bg-blue-100
    doc.circle(margin + 10, currentY + 15, 10, 'F');
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42); // text-slate-800
    doc.text("Passenger Information", margin + 30, currentY + 18);
    currentY += 25;

    const travelerTable = [
      ["Full Name", `${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}`],
      ["Contact Number", traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"],
      ["Email Address", traveler?.["common_v52_0:Email"]?.EmailID || "N/A"],
      ["Passenger Type", traveler?.TravelerType || "N/A"],
    ];

    autoTable(doc, {
      startY: currentY,
      head: [["Field", "Details"]],
      body: travelerTable,
      theme: "grid",
      styles: { fontSize: 8, cellPadding: 2, textColor: [15, 23, 42] },
      headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 8 },
      margin: { left: margin + 10, right: margin + 10 },
      tableWidth: pageWidth - 4 * margin,
    });
    currentY = doc.lastAutoTable.finalY + 10;

    // Flight Itinerary Section
    doc.setFillColor(219, 234, 254); // bg-blue-50
    doc.roundedRect(margin, currentY, pageWidth - 2 * margin, segments.length * 40 + 20, 5,5, 'F');
    doc.setFillColor(224, 231, 255); // bg-indigo-100
    doc.circle(margin + 10, currentY + 15, 10, 'F');
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text("Flight Itinerary", margin + 30, currentY + 18);
    currentY += 25;

    const itineraryTable = segments.map(segment => [
      `${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"} (${segment?.Origin || "N/A"} → ${segment?.Destination || "N/A"})`,
      getSeatForSegment(segment?.Key, recordData[locatorCode]?.freeSeats, recordData[locatorCode]?.optionalServices),
    ]);

    autoTable(doc, {
      startY: currentY,
      head: [["Flight", "Seat"]],
      body: itineraryTable,
      theme: "grid",
      styles: { fontSize: 8, cellPadding: 2, textColor: [15, 23, 42] },
      headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 8 },
      margin: { left: margin + 10, right: margin + 10 },
      tableWidth: pageWidth - 4 * margin,
    });
    currentY = doc.lastAutoTable.finalY + 10;

    // Flight Schedule Section
    doc.setFillColor(241, 245, 249); // bg-white
    doc.roundedRect(margin, currentY, pageWidth - 2 * margin, segments.length * 20 + 30, 5, 5, 'F');
    doc.setFillColor(167, 243, 208); // bg-emerald-100
    doc.circle(margin + 10, currentY + 15, 10, 'F');
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text("Flight Schedule", margin + 30, currentY + 18);
    currentY += 25;

    const scheduleTable = segments.map(segment => [
      `${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"}`,
      segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A",
      segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A",
      `${segment?.TravelTime || "N/A"} min`,
      segment?.CabinClass || "N/A",
    ]);

    autoTable(doc, {
      startY: currentY,
      head: [["Flight", "Departure", "Arrival", "Duration", "Class"]],
      body: scheduleTable,
      theme: "grid",
      styles: { fontSize: 7, cellPadding: 2, textColor: [15, 23, 42] },
      headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 7 },
      margin: { left: margin + 10, right: margin + 10 },
      tableWidth: pageWidth - 4 * margin,
    });
    currentY = doc.lastAutoTable.finalY + 10;

    // Pricing Details Section
    doc.setFillColor(204, 251, 241); // bg-emerald-50
    doc.roundedRect(margin, currentY, pageWidth - 2 * margin, 60, 5, 5,'F');
    doc.setFillColor(167, 243, 208); // bg-emerald-100
    doc.circle(margin + 10, currentY + 15, 10, 'F');
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text("Pricing Details", margin + 30, currentY + 18);
    currentY += 25;

    const pricingTable = [
      ["Base Price", airReservations[0]?.["air:AirPricingInfo"]?.BasePrice || "N/A"],
      ["Taxes & Fees", airReservations[0]?.["air:AirPricingInfo"]?.Taxes || "N/A"],
      ["Total Amount", airReservations[0]?.["air:AirPricingInfo"]?.TotalPrice || "N/A"],
    ];

    autoTable(doc, {
      startY: currentY,
      head: [["Description", "Amount"]],
      body: pricingTable,
      theme: "grid",
      styles: { fontSize: 8, cellPadding: 2, textColor: [15, 23, 42] },
      headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255], fontSize: 8 },
      margin: { left: margin + 10, right: margin + 10 },
      tableWidth: pageWidth - 4 * margin,
    });
    currentY = doc.lastAutoTable.finalY + 10;

    // Additional Services Section (Conditional)
    if (optionalServices.length > 0) {
      doc.setFillColor(241, 245, 249); // bg-white
      doc.roundedRect(margin, currentY, pageWidth - 2 * margin, optionalServices.length * 20 + 30, 5, 5, 'F');
      doc.setFillColor(221, 214, 254); // bg-purple-100
      doc.circle(margin + 10, currentY + 15, 10, 'F');
      doc.setFontSize(14);
      doc.setTextColor(15, 23, 42);
      doc.text("Additional Services", margin + 30, currentY + 18);
      currentY += 25;

      const servicesTable = optionalServices.map(service => [
        service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A",
        service?.TotalPrice || "N/A",
      ]);
      servicesTable.push(["Total Services", optionalServiceTotal?.TotalPrice || "N/A"]);

      autoTable(doc, {
        startY: currentY,
        head: [["Service", "Price"]],
        body: servicesTable,
        theme: "grid",
        styles: { fontSize: 7, cellPadding: 2, textColor: [15, 23, 42] },
        headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontSize: 7 },
        margin: { left: margin + 10, right: margin + 10 },
        tableWidth: pageWidth - 4 * margin,
      });
    }

    // Save the PDF
    const username = traveler?.["common_v52_0:BookingTravelerName"]?.Last || "passenger";
    doc.save(`pnr_confirmation_${username}_${locatorCode || "unknown"}.pdf`);
  };

  const handlePrintTicket = () => {
    window.print()
  }

  const handleShareItinerary = async (traveler, segments, locatorCode) => {
    const itineraryText = segments
      .map(
        segment =>
          `Flight: ${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"} (${segment?.Origin || "N/A"} → ${segment?.Destination || "N/A"})\nDeparture: ${
            segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A"
          }\nArrival: ${
            segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A"
          }\nSeat: ${getSeatForSegment(segment?.Key, recordData[locatorCode]?.freeSeats, recordData[locatorCode]?.optionalServices)}`
      )
      .join("\n\n")

    const shareText = `PNR Confirmation\nPNR: ${locatorCode || "N/A"}\nPassenger: ${
      traveler
        ? `${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${
            traveler?.["common_v52_0:BookingTravelerName"]?.First || ""
          } ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}`
        : "Unknown Traveler"
    }\nContact: ${traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"}\nEmail: ${
      traveler?.["common_v52_0:Email"]?.EmailID || "N/A"
    }\n${itineraryText}\nTotal Price: N/A`

    if (navigator.share) {
      try {
        await navigator.share({
          title: "PNR Confirmation",
          text: shareText
        })
      } catch (error) {
        console.error("Error sharing itinerary:", error)
      }
    } else {
      navigator.clipboard.writeText(shareText)
      setSuccessMessage("PNR details copied to clipboard!")
      setTimeout(() => setSuccessMessage(""), 3000)
    }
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
    // const storedReservations = JSON.parse(sessionStorage.getItem("flight_reservations")) || []
    // const reservation = storedReservations.find(res => res.reservationLocatorCode === locatorCode)

    // if (!reservation) {
    //   console.warn(`No reservation found for locator: ${locatorCode}`)
    //   setSuccessMessage(`No reservation found for PNR ${locatorCode}.`)
    //   setIsGenerating(prev => ({ ...prev, [locatorCode]: false }))
    //   setTimeout(() => setSuccessMessage(""), 3000)
    //   return
    // }

    const allTickets = []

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
        console.warn("No ETRs found in response for locator:", reservation.reservationLocatorCode)
        setSuccessMessage(`No tickets found for PNR ${locatorCode}.`)
        setTimeout(() => setSuccessMessage(""), 3000)
        return
      }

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 pt-16 print:bg-white">
      {successMessage && (
        <div className="fixed top-4 right-4 bg-emerald-500 text-white px-6 py-3 rounded-xl shadow-lg animate-fade-in z-50 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5" />
          {successMessage}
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
              {universalRecords.reduce((acc, record) => acc + (recordData[record?.["universal:ProviderReservationInfo"]?.LocatorCode]?.bookingTravelers?.length || 0), 0)} traveler(s) confirmed.
            </p>
          </div>

          {universalRecords.map((record, recordIndex) => {
            const gdspnr = record?.["universal:ProviderReservationInfo"]?.LocatorCode || "N/A"
            const airReservationLocatorCode = record?.["air:AirReservation"]?.LocatorCode 
            const locatorCode = record?.LocatorCode
            const supplierlocatorCode = record?.["air:AirReservation"]?.['common_v52_0:SupplierLocator'].SupplierLocatorCode || "N/A"
            const data = recordData[locatorCode] || {}
            const { airReservations = [], bookingTravelers = [], airlinepnr = "N/A", formOfPayment = null, optionalServices = [], optionalServiceTotal = null, isCancelled = false, isCancelling = false } = data

            console.log(airReservations)
            return bookingTravelers.map((traveler, travelerIndex) => {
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
                                {traveler?.["common_v52_0:Email"]?.EmailID }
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

                    <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-6 border border-emerald-200">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                          <CreditCard className="w-5 h-5 text-emerald-600" />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-800">Pricing Details</h3>
                      </div>

                      {/* <div className="grid md:grid-cols-3 gap-6">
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
                      </div> */}

                       <div className="grid md:grid-cols-3 gap-6">
                        {/* <div className="bg-white rounded-xl p-4 border border-emerald-200">
                          <p className="text-sm text-slate-500 mb-1">Base Price</p>
                          <p className="text-xl font-bold text-slate-800">
                            {`INR${airReservations.reduce((sum, reservation) => {
                              const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                                ? reservation["air:AirPricingInfo"]
                                : reservation?.["air:AirPricingInfo"]
                                  ? [reservation["air:AirPricingInfo"]]
                                  : [];
                              return sum + pricingInfos.reduce((acc, pricing) => acc + (parseFloat(pricing?.BasePrice?.replace("INR", "")) || 0), 0);
                            }, 0).toFixed(2)}`}
                          </p>
                        </div>
                        <div className="bg-white rounded-xl p-4 border border-emerald-200">
                          <p className="text-sm text-slate-500 mb-1">Taxes & Fees</p>
                          <p className="text-xl font-bold text-slate-800">
                            {`INR${airReservations.reduce((sum, reservation) => {
                              const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                                ? reservation["air:AirPricingInfo"]
                                : reservation?.["air:AirPricingInfo"]
                                  ? [reservation["air:AirPricingInfo"]]
                                  : [];
                              return sum + pricingInfos.reduce((acc, pricing) => acc + (parseFloat(pricing?.Taxes?.replace("INR", "")) || 0), 0);
                            }, 0).toFixed(2)}`}
                          </p>
                        </div>
                        <div className="bg-white rounded-xl p-4 border border-emerald-200">
                          <p className="text-sm text-slate-500 mb-1">Total Amount</p>
                          <p className="text-2xl font-bold text-emerald-600">
                            {`INR${airReservations.reduce((sum, reservation) => {
                              const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                                ? reservation["air:AirPricingInfo"]
                                : reservation?.["air:AirPricingInfo"]
                                  ? [reservation["air:AirPricingInfo"]]
                                  : [];
                              return sum + pricingInfos.reduce((acc, pricing) => acc + (parseFloat(pricing?.TotalPrice?.replace("INR", "")) || 0), 0);
                            }, 0).toFixed(2)}`}
                          </p>
                        </div> */}

                      {/* Find pricing info for the current traveler's passenger type */}
                        {(() => {
                          const travelerType = traveler?.TravelerType || "ADT"; // Default to ADT if not specified
                          let pricingInfo = null;
                          for (const reservation of airReservations) {
                            const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                              ? reservation["air:AirPricingInfo"]
                              : reservation?.["air:AirPricingInfo"]
                                ? [reservation["air:AirPricingInfo"]]
                                : [];
                            pricingInfo = pricingInfos.find(p => p?.['air:PassengerType'].Code === travelerType);
                            // console.log(pricingInfo)
                            if (pricingInfo) break; // Found the matching pricing info
                          }
                          return (
                            <>
                              <div className="bg-white rounded-xl p-4 border border-emerald-200">
                                <p className="text-sm text-slate-500 mb-1">Base Price</p>
                                <p className="text-xl font-bold text-slate-800">
                                  {pricingInfo?.BasePrice || "INR0.00"}
                                </p>
                              </div>
                              <div className="bg-white rounded-xl p-4 border border-emerald-200">
                                <p className="text-sm text-slate-500 mb-1">Taxes & Fees</p>
                                <p className="text-xl font-bold text-slate-800">
                                  {pricingInfo?.Taxes || "INR0.00"}
                                </p>
                              </div>
                              <div className="bg-white rounded-xl p-4 border border-emerald-200">
                                <p className="text-sm text-slate-500 mb-1">Total Amount</p>
                                <p className="text-2xl font-bold text-emerald-600">
                                  {pricingInfo?.TotalPrice || "INR0.00"}
                                </p>
                              </div>
                            </>
                          );
                        })()}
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

                  <div className="bg-slate-50 p-6 print:hidden">
                    <div className="flex flex-wrap gap-4 justify-center">
                      <button
                        onClick={() => 
                          generateFlightInvoicePDF(recordData, locatorCode, traveler, segments, gdspnr, airlinepnr, airReservations, optionalServices, optionalServiceTotal)}
                        className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
                      > 
                      {/* (traveler, segments, locatorCode, gdspnr, airlinepnr, airReservations, optionalServices, optionalServiceTotal) */}
                        <Download className="w-5 h-5" />
                        Download PDF
                      </button>

                      <button
                        onClick={handlePrintTicket}
                        className="flex items-center gap-2 px-6 py-3 bg-slate-600 text-white rounded-xl hover:bg-slate-700 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
                      >
                        <Printer className="w-5 h-5" />
                        Print Ticket
                      </button>

                      <button
                        onClick={() => handleShareItinerary(traveler, segments, locatorCode)}
                        className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
                      >
                        <Share2 className="w-5 h-5" />
                        Share Details
                      </button>

                      <button
                        onClick={() => handleAirTicketing(airReservationLocatorCode)}
                        disabled={isGenerating[airReservationLocatorCode]}
                        className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                          isGenerating[airReservationLocatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-purple-600 hover:bg-purple-700"
                        }`}
                      >
                        {isGenerating[airReservationLocatorCode] ? (
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Plane className="w-5 h-5" />
                        )}
                        {isGenerating[airReservationLocatorCode] ? "Generating..." : "Generate Ticket"}
                      </button>

                      <div className="relative group">
                        <button
                          onClick={() => handleAirCancelTicketingReq(locatorCode)}
                          disabled={isCancelled || isCancelling}
                          className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                            isCancelled || isCancelling ? "bg-slate-400 cursor-not-allowed" : "bg-red-600 hover:bg-red-700"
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
    </div>
  )
}

export default TicketingSuccess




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
