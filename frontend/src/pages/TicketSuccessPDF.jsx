
"use client"

import { useRef } from "react"
import jsPDF from "jspdf"
import urbaneLogo from "../assets/logo.png" // Assuming the logo import path is the same

const TicketSuccessPDF = ({ isAccountant = false, data, buttonText, buttonClass }) => {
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

  // Function to get seat for segment (copied from original code)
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

  // Calculate totals (copied from original code)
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

  const handleDownload = async () => {
    const pdf = new jsPDF('p', 'mm', 'a4')
    await pdf.html(contentRef.current, {
      x: 0,
      y: 0,
      html2canvas: {
        scale: 0.264, // Approximate px to mm conversion for A4
      },
      margin: [0, 0, 0, 0],
      autoPaging: 'text'
    })
    pdf.save(`${isAccountant ? 'accountant' : 'client'}_pnr_confirmation_${gdspnr || "unknown"}.pdf`)
  }

  return (
    <>
      <button
        onClick={handleDownload}
        className={buttonClass || `flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${isAccountant ? "bg-indigo-600 hover:bg-indigo-700" : "bg-blue-600 hover:bg-blue-700"}`}
      >
        {buttonText || `Download ${isAccountant ? 'Accountant' : 'Client'} PDF`}
      </button>

      <div
        ref={contentRef}
        className="font-sans text-gray-800"
        style={{
          position: 'absolute',
          left: '-9999px',
          width: '210mm',
          padding: 0,
          margin: 0,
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

export default TicketSuccessPDF