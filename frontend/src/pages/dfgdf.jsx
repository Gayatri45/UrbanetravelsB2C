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
    const res = await fetch('http://192.168.1.31:3000/api/upload', {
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
      const pdfUrl = `http://192.168.1.31:3000${path}`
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

      const optionalData = optionalKeys.map(optionalKey => ({
        id: optionalKey.split("optional_")[1],
        value: markupData[locatorCode][optionalKey],
      }));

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
      console.warn(`No image file found for ${locatorCode}`);
      setError("No image selected");
      setTimeout(() => setError(""), 3000);
      return;
    }

    setIsUploading(prev => ({ ...prev, [locatorCode]: true }));

    try {
      console.log(`Uploading image for ${locatorCode}:`, file.name);
      const formData = new FormData();
      formData.append('image', file, `${locatorCode}_${file.name}`);

      const res = await fetch('http://192.168.1.31:3000/api/upload', {
        method: 'POST',
        body: formData
      });

      const data = await res.json();
      console.log(`Uploaded path for ${locatorCode}:`, data.path);

      if (data.success && data.path) {
        setUploadedImages(prev => ({ ...prev, [locatorCode]: data.path }));
        setSuccessMessage(`Image uploaded successfully for PNR ${locatorCode}!`);
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (err) {
      console.error(`Error uploading image for ${locatorCode}:`, err);
      setError(`Failed to upload image for PNR ${locatorCode}: ${err.message}`);
      setTimeout(() => setError(""), 3000);
    } finally {
      setIsUploading(prev => ({ ...prev, [locatorCode]: false }));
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