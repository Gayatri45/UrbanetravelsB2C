

const CorperateImportPNRAddMarkUsssp = () => {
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
  const [productionInfo, setProductionInfo] = useState(null)
  const [projectInfo, setProjectInfo] = useState(null)
  const [gstInfo, setGstInfo] = useState(null)
  const [corporateStaff, setCorporateStaff] = useState(null)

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
        flightBookings.forEach((booking, index) => {
          const locatorCode = booking?.ProviderReservationInfo?.LocatorCode || `unknown_${index}`;
          newRecordData[locatorCode] = {
            bookingTravelers: booking?.FlightTravelersList || [],
            airSegments: booking?.AirSegmentList || [],
            pricingInfo: booking?.AirPricingInfo || [],
            optionalServices: booking?.OptionalServices || [],
            optionalServiceTotal: booking?.OptionalServiceTotal || { TotalPrice: booking?.OptionalServices?.reduce((sum, s) => sum + parseFloat(s.TotalPrice?.replace("INR", "") || 0), 0) + "INR" },
            airReservations: [{ "air:AirPricingInfo": booking?.AirPricingInfo || [], "air:AirSegment": booking?.AirSegmentList || [] }],
            gdspnr: locatorCode,
            airlinepnr: response.data?.searchRequests?.airlineLocatorCodes?.[index] || "",
            freeSeats: booking?.FreeSeats || [],
            isCancelled: false,
            isCancelling: false,
          };
        });
        setRecordData(newRecordData);
        setUniversalRecords(flightBookings);
        setIsUniversalRecord(true)

        // Extract corporate, production, project, and GST info from response
        const searchRequests = response.data?.searchRequests || {}
        setCorporateStaff({
          name: searchRequests?.staffId ? `Staff ID: ${searchRequests.staffId}` : "GAYATRI KUMARI", // Fallback to sample
          email: "gk161897@gmail.com" // From sample
        })
        setProductionInfo({
          name: searchRequests?.ProductionId ? `Production ID: ${searchRequests.ProductionId}` : "JAR PICTURES LLP" // Fallback
        })
        setProjectInfo({
          name: searchRequests?.ProjectId ? `Project ID: ${searchRequests.ProjectId}` : "Ustra" // Fallback
        })
        setGstInfo({
          number: searchRequests?.gstNumber || "27AARFJ5489K1ZE",
          companyName: searchRequests?.orgName || "JAR PICTURES LLP",
          address: "Adheri, Versova Andheri West, Mumbai - 400061",
          email: "jarpictures@gmail.com",
          phone: "9250736309"
        })

        if (!response.data.Projects || response.data.Projects.length === 0) {
          setError("No projects found for this production")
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

    const gst = gstInfo // Use extracted GST info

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
        <p><strong>GST Number:</strong> ${gst.number}</p>
        <p><strong>Company Name:</strong> ${gst.companyName}</p>
        <p><strong>Address:</strong> ${gst.address}</p>
        <p><strong>Email:</strong> ${gst.email}</p>
        <p><strong>Phone:</strong> ${gst.phone}</p>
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
          <p>Corporate Staff: ${corporateStaff?.name || ""}</p>
          <p>Email: ${corporateStaff?.email || ""}</p>
          <p>Production: ${productionInfo?.name || ""}</p>
          <p>Project: ${projectInfo?.name || ""}</p>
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

  const handleGenerateAccountantPDF = async (locatorCode, traveler) => {
    const data = recordData[locatorCode]
    console.log(data)
    const { airReservations, gdspnr, airlinepnr, optionalServices, optionalServiceTotal } = data
    const segments = airReservations.flatMap(res => Array.isArray(res["air:AirSegment"]) ? res["air:AirSegment"] : [res["air:AirSegment"]])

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
                  <p><strong>${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</strong></p>
                  <p><strong>Email:</strong> ${traveler?.["common_v52_0:Email"]?.EmailID || ""}</p>
                  <p><strong>Phone:</strong> ${traveler?.["common_v52_0:PhoneNumber"]?.Number || ""}</p>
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
                <tr>
                  <td>${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</td>
                  <td>${traveler?.["common_v52_0:Email"]?.EmailID || ""}</td>
                  <td>${traveler?.["common_v52_0:PhoneNumber"]?.Number || ""}</td>
                  <td>${traveler?.TravelerType || ""}</td>
                </tr>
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
            <table>
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                ${(() => {
                  const travelerType = traveler?.TravelerType || "ADT"
                  let pricingInfo = null
                  for (const reservation of airReservations) {
                    const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                      ? reservation["air:AirPricingInfo"]
                      : reservation?.["air:AirPricingInfo"]
                        ? [reservation["air:AirPricingInfo"]]
                        : []
                    pricingInfo = pricingInfos.find((p) => p?.["air:PassengerType"].Code === travelerType)
                    if (pricingInfo) break
                  }
                  return `
                    <tr>
                      <td>Base Price</td>
                      <td>${pricingInfo?.BasePrice || "INR0.00"}</td>
                    </tr>
                    <tr>
                      <td>Taxes & Fees</td>
                      <td>${pricingInfo?.Taxes || "INR0.00"}</td>
                    </tr>
                    <tr>
                      <td>Total Amount</td>
                      <td>${pricingInfo?.TotalPrice || "INR0.00"}</td>
                    </tr>
                  `
                })()}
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
                    <th>Price</th>
                  </tr>
                </thead>
                <tbody>
                  ${optionalServices
                    .map(
                      (service) => `
                    <tr>
                      <td>${service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || ""}</td>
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

            <!-- Total Section -->
            <div class="total-section">
              ${(() => {
                const travelerType = traveler?.TravelerType || "ADT"
                let pricingInfo = null
                for (const reservation of airReservations) {
                  const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                    ? reservation["air:AirPricingInfo"]
                    : reservation?.["air:AirPricingInfo"]
                      ? [reservation["air:AirPricingInfo"]]
                      : []
                  pricingInfo = pricingInfos.find((p) => p?.["air:PassengerType"].Code === travelerType)
                  if (pricingInfo) break
                }
                return `
                  <div>
                    <span>Total Amount</span>
                    <span>${pricingInfo?.TotalPrice || "INR0.00"}</span>
                  </div>
                  <div>
                    <span>No. of Travellers</span>
                    <span>1</span>
                  </div>
                  <div class="grand-total">
                    <span>Grand Total</span>
                    <span>${pricingInfo?.TotalPrice || "INR0.00"}</span>
                  </div>
                `
              })()}
            </div>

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
      filename: `pnr_confirmation_${traveler?.["common_v52_0:BookingTravelerName"]?.Last || "unknown"}_${locatorCode || "unknown"}.pdf`,
      image: { type: "jpeg", quality: 1 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    }

    html2pdf().set(opt).from(element).save()
  }

  const handleGenerateClientPDF = async (locatorCode) => {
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
          pricingInfo = pricingInfos.find(p => p?.["air:PassengerType"].Code === travelerType)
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

  const generateFlightInvoicePDF = (
    recordData,
    locatorCode,
    traveler,
    segments,
    gdspnr,
    airlinepnr,
    airReservations,
    optionalServices,
    optionalServiceTotal,
  ) => {
    const username = traveler?.["common_v52_0:BookingTravelerName"]?.Last || "unknown"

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
                  <p><strong>${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</strong></p>
                  <p><strong>Email:</strong> ${traveler?.["common_v52_0:Email"]?.EmailID || ""}</p>
                  <p><strong>Phone:</strong> ${traveler?.["common_v52_0:PhoneNumber"]?.Number || ""}</p>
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
                <tr>
                  <td>${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</td>
                  <td>${traveler?.["common_v52_0:Email"]?.EmailID || ""}</td>
                  <td>${traveler?.["common_v52_0:PhoneNumber"]?.Number || ""}</td>
                  <td>${traveler?.TravelerType || ""}</td>
                </tr>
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
            <table>
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                ${(() => {
                  const travelerType = traveler?.TravelerType || "ADT"
                  let pricingInfo = null
                  for (const reservation of airReservations) {
                    const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                      ? reservation["air:AirPricingInfo"]
                      : reservation?.["air:AirPricingInfo"]
                        ? [reservation["air:AirPricingInfo"]]
                        : []
                    pricingInfo = pricingInfos.find((p) => p?.["air:PassengerType"].Code === travelerType)
                    if (pricingInfo) break
                  }
                  return `
                    <tr>
                      <td>Base Price</td>
                      <td>${pricingInfo?.BasePrice || "INR0.00"}</td>
                    </tr>
                    <tr>
                      <td>Taxes & Fees</td>
                      <td>${pricingInfo?.Taxes || "INR0.00"}</td>
                    </tr>
                    <tr>
                      <td>Total Amount</td>
                      <td>${pricingInfo?.TotalPrice || "INR0.00"}</td>
                    </tr>
                  `
                })()}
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
                    <th>Price</th>
                  </tr>
                </thead>
                <tbody>
                  ${optionalServices
                    .map(
                      (service) => `
                    <tr>
                      <td>${service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || ""}</td>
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

            <!-- Total Section -->
            <div class="total-section">
              ${(() => {
                const travelerType = traveler?.TravelerType || "ADT"
                let pricingInfo = null
                for (const reservation of airReservations) {
                  const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                    ? reservation["air:AirPricingInfo"]
                    : reservation?.["air:AirPricingInfo"]
                      ? [reservation["air:AirPricingInfo"]]
                      : []
                  pricingInfo = pricingInfos.find((p) => p?.["air:PassengerType"].Code === travelerType)
                  if (pricingInfo) break
                }
                return `
                  <div>
                    <span>Total Amount</span>
                    <span>${pricingInfo?.TotalPrice || "INR0.00"}</span>
                  </div>
                  <div>
                    <span>No. of Travellers</span>
                    <span>1</span>
                  </div>
                  <div class="grand-total">
                    <span>Grand Total</span>
                    <span>${pricingInfo?.TotalPrice || "INR0.00"}</span>
                  </div>
                `
              })()}
            </div>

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
      filename: `pnr_confirmation_${username}_${locatorCode || "unknown"}.pdf`,
      image: { type: "jpeg", quality: 1 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    }

    html2pdf().set(opt).from(element).save()
  }

  const generateFlightInvoicePDFNoPrice = (
    locatorCode,
    traveler,
    segments,
    gdspnr,
    airlinepnr,
  ) => {
    const username = traveler?.["common_v52_0:BookingTravelerName"]?.Last || "unknown"

    const htmlContent = `<!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Flight Confirmation (No Price)</title>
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
                  <p><strong>${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</strong></p>
                  <p><strong>Email:</strong> ${traveler?.["common_v52_0:Email"]?.EmailID || ""}</p>
                  <p><strong>Phone:</strong> ${traveler?.["common_v52_0:PhoneNumber"]?.Number || ""}</p>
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
                <tr>
                  <td>${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</td>
                  <td>${traveler?.["common_v52_0:Email"]?.EmailID || ""}</td>
                  <td>${traveler?.["common_v52_0:PhoneNumber"]?.Number || ""}</td>
                  <td>${traveler?.TravelerType || ""}</td>
                </tr>
              </tbody>
            </table>

            <!-- Flight Itinerary Table -->
            <h2 class="section-title">Flight Itinerary</h2>
            <table>
              <thead>
                <tr>
                  <th>Flight</th>
                </tr>
              </thead>
              <tbody>
                ${segments
                  .map(
                    (segment) => `
                  <tr>
                    <td>${segment?.Carrier || ""} ${segment?.FlightNumber || ""} (${segment?.Origin || ""} → ${segment?.Destination || ""})</td>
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
      filename: `pnr_confirmation_no_price_${username}_${locatorCode || "unknown"}.pdf`,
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

      const res = await fetch("http://192.168.1.31:3000/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json()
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
              {universalRecords.length} booking(s) confirmed.
            </p>
          </div>        

          {isUniversalRecord && universalRecords.map((record, recordIndex) => {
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
            airReservations.forEach(reservation => {
              const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"]) ? reservation["air:AirPricingInfo"] : [reservation["air:AirPricingInfo"]];
              pricingInfos.forEach(pricing => {
                totalBase += parseFloat(pricing?.BasePrice?.replace("INR", "") || 0);
                totalTaxes += parseFloat(pricing?.Taxes?.replace("INR", "") || 0);
                totalAmount += parseFloat(pricing?.TotalPrice?.replace("INR", "") || 0);
              });
            });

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

                {tickets.length > 0 && (
                  <div className="bg-gradient-to-r from-blue-300 to-indigo-400 text-white px-8 py-2">
                    <div className="flex flex-col justify-between items-end">
                      <div className="flex items-center">
                        <div>
                          <h2 className="text-xl font-bold">Ticket Number</h2>
                          <p className="text-blue-100">
                            {tickets[recordIndex].TicketNumber}
                          </p>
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
                          {bookingTravelers.map((traveler, idx) => {
                             const travelerName =
                            typeof traveler.BookingTravelerName === "string"
                              ? parseIfString(traveler.BookingTravelerName)
                              : traveler.BookingTravelerName || {}
                          const travelerAddress =
                            typeof traveler.Address === "string"
                              ? parseIfString(traveler.Address)
                              : traveler.Address || {}
                          const travelerSSR = Array.isArray(traveler.TravelerSSRList) ? traveler.TravelerSSRList : parseIfString(traveler.TravelerSSRList) || []
                          const travelerEmail = traveler.EmailID ? (Array.isArray(traveler.EmailID) ? traveler.EmailID[0] : traveler.EmailID) : traveler.Email ? (Array.isArray(traveler.Email) ? traveler.Email[0]?.EmailID : traveler.Email?.EmailID) : null
                          const travelerPhone = traveler.PhoneNumber ? (Array.isArray(traveler.PhoneNumber) ? traveler.PhoneNumber[0]?.Number : traveler.PhoneNumber?.Number) : null                                              
                          return (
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
                          )})}
                        </tbody>
                      </table>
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
                          INR{totalBase.toFixed(2)}
                        </p>
                      </div>
                      <div className="bg-white rounded-xl p-4 border border-emerald-200">
                        <p className="text-sm text-slate-500 mb-1">Taxes & Fees</p>
                        <p className="text-xl font-bold text-slate-800">
                          INR{totalTaxes.toFixed(2)}
                        </p>
                      </div>
                      <div className="bg-white rounded-xl p-4 border border-emerald-200">
                        <p className="text-sm text-slate-500 mb-1">Total Amount</p>
                        <p className="text-2xl font-bold text-emerald-600">
                          INR{totalAmount.toFixed(2)}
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
                                  {service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || ""}
                                </td>
                                <td className="px-6 py-4 text-right font-semibold text-slate-800">
                                  {service?.TotalPrice || ""}
                                </td>
                              </tr>
                            ))}
                            <tr className="bg-slate-50 font-semibold">
                              <td className="px-6 py-4 text-slate-800">Total Services</td>
                              <td className="px-6 py-4 text-right text-slate-800">
                                {optionalServiceTotal?.TotalPrice || ""}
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
                      let travelerPricing = pricingInfo.find(p => p?.PassengerTypeList.find(pt => pt?.Code === travelerType && pt.BookingTravelerRef === traveler?.Key)) || {};
                      const category = `flight_${travelerPricing.Key}`
                      const baseAmount = parseFloat(travelerPricing?.TotalPrice?.replace("INR", "") || 0)
                      const label = `Flight Price for ${traveler?.FirstName || ""} ${traveler?.LastName || ""}`     
                      console.log("traveler", traveler)
                      console.log("travelerPricing ", travelerPricing)              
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
                        className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
                      >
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
                          )
                        }
                        disabled={!uploadedImages[locatorCode]}
                        className="flex items-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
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

                <div className="bg-white p-6 rounded-xl mt-8">
                  <h3 className="text-2xl font-bold mb-4">Traveler Specific Documents</h3>
                  <div className="space-y-4">
                    {bookingTravelers.map((traveler, travelerIndex) => (
                      <div key={travelerIndex} className="bg-slate-50 p-4 rounded-lg flex justify-between items-center">
                        <p className="font-medium">
                          For {traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} {traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}
                        </p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleGenerateAccountantPDF(locatorCode, traveler)}
                            disabled={!uploadedImages[locatorCode]}
                            className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
                          >
                            <Download className="w-4 h-4" />
                            Accountant PDF
                          </button>
                          <button
                            onClick={() => generateFlightInvoicePDFNoPrice(locatorCode, traveler, segments, gdspnr, airlinepnr)}
                            disabled={!uploadedImages[locatorCode]}
                            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                          >
                            <Download className="w-4 h-4" />
                            No Price PDF
                          </button>
                        </div>
                      </div>
                    ))}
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
  const [bookingTravelers, setBookingTravelers] = useState([])
  const [segments, setSegments] = useState([])
  const [pricingInfo, setPricingInfo] = useState([])
  const [optionalServices, setOptionalServices] = useState([])

  useEffect(() => {
    console.log("searchRequestId: ", searchRequestId)
    const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}")
    const key = staff.staffUniqueKey    
    const fetchFlightBookingBySearchId = async () => {
      try {
        const url = `${API_URL}/bookings/staff/${staff?.staffId}/${searchRequestId}`
        console.log(`Sending request to: ${url}`)
        const config = {
          withCredentials: true, // ✅ put it here, not in headers
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}`,
          },
        };
        console.log("Axios request config:", config)
        const response = await axios.get(url, config)
        console.log("IMPORT PNR RESPONSE:", response.data)
        setUniversalRecords(response.data?.searchRequests)
        setIsUniversalRecord(true)
        console.log(response.data?.searchRequests?.flightBookingList?.[0]?.Tickets)
        setTickets(response.data?.searchRequests?.flightBookingList?.[0]?.Tickets)
        setBookingTravelers(response.data?.searchRequests?.flightBookingList?.[0]?.FlightTravelersList)
        setSegments(response.data?.searchRequests?.flightBookingList?.[0]?.AirSegmentList)
        setPricingInfo(response.data?.searchRequests?.flightBookingList?.[0]?.AirPricingInfo)
        setOptionalServices(response.data?.searchRequests?.flightBookingList?.[0]?.OptionalServices || [])
        if (!response.data.Projects || response.data.Projects.length === 0) {
          setError("No projects found for this production")
        }
      } catch (err) {
        console.error("Error fetching projects:", err.message, err.response?.data)
        const errorMsg = err.response?.data?.error || "Failed to load projects"
        setError(errorMsg)
        toast.error(errorMsg)
        if (err.response?.status === 403 || err.response?.status === 404) {
          navigate("/cooperate/productions")
        }
      }
    }
    fetchFlightBookingBySearchId()    
  }, [searchRequestId, navigate]);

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

  const handleGenerateAccountantPDF = async (locatorCode) => {
    const data = recordData[locatorCode]
    console.log(data)
    const { bookingTravelers, airReservations, gdspnr, airlinepnr, optionalServices, optionalServiceTotal } = data
    const segments = airReservations.flatMap(res => Array.isArray(res["air:AirSegment"]) ? res["air:AirSegment"] : [res["air:AirSegment"]])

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
                  <p><strong>${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</strong></p>
                  <p><strong>Email:</strong> ${traveler?.["common_v52_0:Email"]?.EmailID || ""}</p>
                  <p><strong>Phone:</strong> ${traveler?.["common_v52_0:PhoneNumber"]?.Number || ""}</p>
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
                <tr>
                  <td>${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</td>
                  <td>${traveler?.["common_v52_0:Email"]?.EmailID || ""}</td>
                  <td>${traveler?.["common_v52_0:PhoneNumber"]?.Number || ""}</td>
                  <td>${traveler?.TravelerType || ""}</td>
                </tr>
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
            <table>
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                ${(() => {
                  const travelerType = traveler?.TravelerType || "ADT"
                  let pricingInfo = null
                  for (const reservation of airReservations) {
                    const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                      ? reservation["air:AirPricingInfo"]
                      : reservation?.["air:AirPricingInfo"]
                        ? [reservation["air:AirPricingInfo"]]
                        : []
                    pricingInfo = pricingInfos.find((p) => p?.["air:PassengerType"].Code === travelerType)
                    if (pricingInfo) break
                  }
                  return `
                    <tr>
                      <td>Base Price</td>
                      <td>${pricingInfo?.BasePrice || "INR0.00"}</td>
                    </tr>
                    <tr>
                      <td>Taxes & Fees</td>
                      <td>${pricingInfo?.Taxes || "INR0.00"}</td>
                    </tr>
                    <tr>
                      <td>Total Amount</td>
                      <td>${pricingInfo?.TotalPrice || "INR0.00"}</td>
                    </tr>
                  `
                })()}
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
                    <th>Price</th>
                  </tr>
                </thead>
                <tbody>
                  ${optionalServices
                    .map(
                      (service) => `
                    <tr>
                      <td>${service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || ""}</td>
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

            <!-- Total Section -->
            <div class="total-section">
              ${(() => {
                const travelerType = traveler?.TravelerType || "ADT"
                let pricingInfo = null
                for (const reservation of airReservations) {
                  const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                    ? reservation["air:AirPricingInfo"]
                    : reservation?.["air:AirPricingInfo"]
                      ? [reservation["air:AirPricingInfo"]]
                      : []
                  pricingInfo = pricingInfos.find((p) => p?.["air:PassengerType"].Code === travelerType)
                  if (pricingInfo) break
                }
                return `
                  <div>
                    <span>Total Amount</span>
                    <span>${pricingInfo?.TotalPrice || "INR0.00"}</span>
                  </div>
                  <div>
                    <span>No. of Travellers</span>
                    <span>1</span>
                  </div>
                  <div class="grand-total">
                    <span>Grand Total</span>
                    <span>${pricingInfo?.TotalPrice || "INR0.00"}</span>
                  </div>
                `
              })()}
            </div>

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
      filename: `pnr_confirmation_${username}_${locatorCode || "unknown"}.pdf`,
      image: { type: "jpeg", quality: 1 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    }

    html2pdf().set(opt).from(element).save()

    // try {
    //   const html = generateFlightInvoiceHTML(false, recordData, locatorCode, bookingTravelers, segments, gdspnr, airlinepnr, airReservations, optionalServices, optionalServiceTotal)
    //   const blob = await generatePDFfromHTML(html)
    //   const url = URL.createObjectURL(blob)
    //   const a = document.createElement('a')
    //   a.href = url
    //   a.download = `client_pnr_confirmation_${gdspnr || "unknown"}.pdf`
    //   a.click()
    //   URL.revokeObjectURL(url)
    // } catch (err) {
    //   console.error('Error generating client PDF:', err)
    //   setError('Failed to generate client PDF')
    //   setTimeout(() => setError(''), 3000)
    // }
  }

  const handleGenerateClientPDF = async (locatorCode) => {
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

  const generateFlightInvoicePDF = (
    recordData,
    locatorCode,
    traveler,
    segments,
    gdspnr,
    airlinepnr,
    airReservations,
    optionalServices,
    optionalServiceTotal,
  ) => {
    const username = traveler?.["common_v52_0:BookingTravelerName"]?.Last || "passenger"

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
                  <p><strong>${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</strong></p>
                  <p><strong>Email:</strong> ${traveler?.["common_v52_0:Email"]?.EmailID || ""}</p>
                  <p><strong>Phone:</strong> ${traveler?.["common_v52_0:PhoneNumber"]?.Number || ""}</p>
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
                <tr>
                  <td>${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</td>
                  <td>${traveler?.["common_v52_0:Email"]?.EmailID || ""}</td>
                  <td>${traveler?.["common_v52_0:PhoneNumber"]?.Number || ""}</td>
                  <td>${traveler?.TravelerType || ""}</td>
                </tr>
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
            <table>
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                ${(() => {
                  const travelerType = traveler?.TravelerType || "ADT"
                  let pricingInfo = null
                  for (const reservation of airReservations) {
                    const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                      ? reservation["air:AirPricingInfo"]
                      : reservation?.["air:AirPricingInfo"]
                        ? [reservation["air:AirPricingInfo"]]
                        : []
                    pricingInfo = pricingInfos.find((p) => p?.["air:PassengerType"].Code === travelerType)
                    if (pricingInfo) break
                  }
                  return `
                    <tr>
                      <td>Base Price</td>
                      <td>${pricingInfo?.BasePrice || "INR0.00"}</td>
                    </tr>
                    <tr>
                      <td>Taxes & Fees</td>
                      <td>${pricingInfo?.Taxes || "INR0.00"}</td>
                    </tr>
                    <tr>
                      <td>Total Amount</td>
                      <td>${pricingInfo?.TotalPrice || "INR0.00"}</td>
                    </tr>
                  `
                })()}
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
                    <th>Price</th>
                  </tr>
                </thead>
                <tbody>
                  ${optionalServices
                    .map(
                      (service) => `
                    <tr>
                      <td>${service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || ""}</td>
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

            <!-- Total Section -->
            <div class="total-section">
              ${(() => {
                const travelerType = traveler?.TravelerType || "ADT"
                let pricingInfo = null
                for (const reservation of airReservations) {
                  const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                    ? reservation["air:AirPricingInfo"]
                    : reservation?.["air:AirPricingInfo"]
                      ? [reservation["air:AirPricingInfo"]]
                      : []
                  pricingInfo = pricingInfos.find((p) => p?.["air:PassengerType"].Code === travelerType)
                  if (pricingInfo) break
                }
                return `
                  <div>
                    <span>Total Amount</span>
                    <span>${pricingInfo?.TotalPrice || "INR0.00"}</span>
                  </div>
                  <div>
                    <span>No. of Travellers</span>
                    <span>1</span>
                  </div>
                  <div class="grand-total">
                    <span>Grand Total</span>
                    <span>${pricingInfo?.TotalPrice || "INR0.00"}</span>
                  </div>
                `
              })()}
            </div>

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
      filename: `pnr_confirmation_${username}_${locatorCode || "unknown"}.pdf`,
      image: { type: "jpeg", quality: 1 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    }

    html2pdf().set(opt).from(element).save()
  }

  const generateFlightInvoicePDFNoPrice = (
    recordData,
    locatorCode,
    traveler,
    segments,
    gdspnr,
    airlinepnr,
  ) => {
    const username = traveler?.["common_v52_0:BookingTravelerName"]?.Last || "passenger"

    const htmlContent = `<!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Flight Confirmation (No Price)</title>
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
                  <p><strong>${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</strong></p>
                  <p><strong>Email:</strong> ${traveler?.["common_v52_0:Email"]?.EmailID || ""}</p>
                  <p><strong>Phone:</strong> ${traveler?.["common_v52_0:PhoneNumber"]?.Number || ""}</p>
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
                <tr>
                  <td>${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</td>
                  <td>${traveler?.["common_v52_0:Email"]?.EmailID || ""}</td>
                  <td>${traveler?.["common_v52_0:PhoneNumber"]?.Number || ""}</td>
                  <td>${traveler?.TravelerType || ""}</td>
                </tr>
              </tbody>
            </table>

            <!-- Flight Itinerary Table -->
            <h2 class="section-title">Flight Itinerary</h2>
            <table>
              <thead>
                <tr>
                  <th>Flight</th>
                </tr>
              </thead>
              <tbody>
                ${segments
                  .map(
                    (segment) => `
                  <tr>
                    <td>${segment?.Carrier || ""} ${segment?.FlightNumber || ""} (${segment?.Origin || ""} → ${segment?.Destination || ""})</td>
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
      filename: `pnr_confirmation_no_price_${username}_${locatorCode || "unknown"}.pdf`,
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

      const res = await fetch("http://192.168.1.31:3000/api/upload", {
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

  console.log(universalRecords?.flightBookingList);
  console.log(tickets);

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
              {universalRecords?.flightBookingList?.[0]?.FlightTravelersIds.length} traveler(s) confirmed.
            </p>
          </div>        

          {isUniversalRecord && universalRecords?.flightBookingList.map((record, recordIndex) => {
            const gdspnr = record?.ProviderReservationInfo?.LocatorCode || ""
            const airlinepnr = universalRecords?.airlineLocatorCodes?.[0]
            // const locatorCode = record?.LocatorCode
            // const supplierlocatorCode =
            //   record?.["air:AirReservation"]?.["common_v52_0:SupplierLocator"].SupplierLocatorCode || ""
            // const data = recordData[locatorCode] || {}
            // const {
            //   airReservations = [],
            //   bookingTravelers = [],
            //   airlinepnr = "",
            //   formOfPayment = null,
            //   optionalServices = [],
            //   optionalServiceTotal = null,
            //   isCancelled = false,
            //   isCancelling = false,
            // } = data

            return bookingTravelers.map((traveler, travelerIndex) => {
            //   const segments = airReservations.reduce((acc, reservation) => {
            //     const reservationSegments = Array.isArray(reservation?.["air:AirSegment"])
            //       ? reservation["air:AirSegment"]
            //       : reservation?.["air:AirSegment"]
            //         ? [reservation["air:AirSegment"]]
            //         : []
            //     return [...acc, ...reservationSegments]
            //   }, [])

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

                  {tickets.length > 0 && (
                    <div className="bg-gradient-to-r from-blue-300 to-indigo-400 text-white px-8 py-2">
                      <div className="flex flex-col justify-between items-end">
                        <div className="flex items-center">
                          <div>
                            <h2 className="text-2xl font-bold">Ticket Number</h2>
                            {/* {tickets.map((ticket, index) => (
                              <p key={index} className="text-blue-100">
                                {ticket?.TicketNumber}
                              </p>
                            ))} */}
                            {tickets[travelerIndex]?.TicketNumber}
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
                                {traveler?.Prefix || ""}{" "}
                                {traveler?.FirstName || ""}{" "}
                                {traveler?.LastName || ""}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <Phone className="w-5 h-5 text-slate-500" />
                            <div>
                              <p className="text-sm text-slate-500">Contact Number</p>
                              <p className="font-semibold text-slate-800">
                                {traveler?.PhoneNumber[travelerIndex] || ""}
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
                                {traveler?.EmailID?.[travelerIndex]?.EmailID || ""}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <CreditCard className="w-5 h-5 text-slate-500" />
                            <div>
                              <p className="text-sm text-slate-500">Passenger Type</p>
                              <p className="font-semibold text-slate-800">{traveler?.TravelerType || "ADT"}</p>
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
                                {/* {getSeatForSegment(segment?.Key, data.freeSeats, data.optionalServices)} */}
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
                            {pricingInfo[0]?.BasePrice || ""}
                          </p>
                        </div>
                        <div className="bg-white rounded-xl p-4 border border-emerald-200">
                          <p className="text-sm text-slate-500 mb-1">Taxes & Fees</p>
                          <p className="text-xl font-bold text-slate-800">
                            {pricingInfo[0]?.Taxes || ""}
                          </p>
                        </div>
                        <div className="bg-white rounded-xl p-4 border border-emerald-200">
                          <p className="text-sm text-slate-500 mb-1">Total Amount</p>
                          <p className="text-2xl font-bold text-emerald-600">
                            {pricingInfo[0]?.TotalPrice || ""}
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
                                    {service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || ""}
                                  </td>
                                  <td className="px-6 py-4 text-right font-semibold text-slate-800">
                                    {service?.TotalPrice || ""}
                                  </td>
                                </tr>
                              ))}
                              <tr className="bg-slate-50 font-semibold">
                                <td className="px-6 py-4 text-slate-800">Total Services</td>
                                <td className="px-6 py-4 text-right text-slate-800">
                                  {optionalServiceTotal?.TotalPrice || ""}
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

                        console.log(pricingInfo)                
                        
                        const baseAmount = parseFloat(pricingInfo?.[0]?.TotalPrice?.replace("INR", "") || 0)
                        const category = `flight_${pricingInfo?.[0].Key}`
                        const label = `Flight Price for ${traveler?.FirstName || ""} ${traveler?.LastName || ""}`

                        return (
                          <MarkupInput
                            key={category}
                            label={label}  
                            category={category}
                            baseAmount={baseAmount}
                            icon={Plane}
                            // locatorCode={locatorCode}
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
                            // locatorCode={locatorCode}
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

                  {/* <div className="bg-slate-50 p-6 print:hidden">
                    <div className="flex flex-wrap gap-4 justify-center">
                      <button
                        onClick={() =>
                          generateFlightInvoicePDF(
                            recordData,
                            locatorCode,
                            traveler,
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
                        Download PDF
                      </button>

                      <button
                        onClick={() =>
                          generateFlightInvoicePDFNoPrice(
                            recordData,
                            locatorCode,
                            traveler,
                            segments,
                            gdspnr,
                            airlinepnr,
                          )
                        }
                        disabled={!uploadedImages[locatorCode]}
                        className="flex items-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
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
                  </div> */}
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


  // return (
  //   <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 pt-16 print:bg-white">
  //     {successMessage && (
  //       <div className="fixed top-4 right-4 bg-emerald-500 text-white px-6 py-3 rounded-xl shadow-lg animate-fade-in z-50 flex items-center gap-2">
  //         <CheckCircle2 className="w-5 h-5" />
  //         {successMessage}
  //       </div>
  //     )}
  //     {error && (
  //       <div className="fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-xl shadow-lg animate-fade-in z-50 flex items-center gap-2">
  //         <AlertTriangle className="w-5 h-5" />
  //         {error}
  //       </div>
  //     )}

  //     <div className="container mx-auto px-4 py-8">
  //       <div className="max-w-6xl mx-auto">
  //         <div className="text-center mb-12">
  //           <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-100 rounded-full mb-6">
  //             <CheckCircle2 className="w-12 h-12 text-emerald-600" />
  //           </div>
  //           <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">Booking Confirmed!</h1>
  //           <p className="text-xl text-slate-600 max-w-2xl mx-auto">
  //             Your flight reservation has been successfully processed.
  //             {universalRecords.length} booking(s) confirmed.
  //           </p>
  //         </div>        

  //         {isUniversalRecord && universalRecords.map((record, recordIndex) => {
  //           const locatorCode = record?.ProviderReservationInfo?.LocatorCode || `unknown_${recordIndex}`;
  //           const data = recordData[locatorCode] || {};
  //           const bookingTravelers = data.bookingTravelers || [];
  //           const segments = data.airSegments || [];
  //           const pricingInfo = data.pricingInfo || [];
  //           const optionalServices = data.optionalServices || [];
  //           const optionalServiceTotal = data.optionalServiceTotal || {};
  //           const airReservations = data.airReservations || [];
  //           const gdspnr = data.gdspnr || "";
  //           const airlinepnr = data.airlinepnr || "";         
  //           let totalBase = 0;
  //           let totalTaxes = 0;
  //           let totalAmount = 0;
            
  //           airReservations.forEach(reservation => {
  //             const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"]) ? reservation["air:AirPricingInfo"] : [reservation["air:AirPricingInfo"]];
  //             pricingInfos.forEach(pricing => {
  //               totalBase += parseFloat(pricing?.BasePrice?.replace("INR", "") || 0);
  //               totalTaxes += parseFloat(pricing?.Taxes?.replace("INR", "") || 0);
  //               totalAmount += parseFloat(pricing?.TotalPrice?.replace("INR", "") || 0);
  //             });
  //           });


  //           return  bookingTravelers.map((traveler, idx) => {
  //             const travelerType = traveler?.TravelerType || "ADT"
  //             const travelerName = typeof traveler.BookingTravelerName === "string" ? parseIfString(traveler.BookingTravelerName) : traveler.BookingTravelerName || {}
  //             const travelerAddress = typeof traveler.Address === "string" ? parseIfString(traveler.Address) : traveler.Address || {}
  //             const travelerSSR = Array.isArray(traveler.TravelerSSRList) ? traveler.TravelerSSRList : parseIfString(traveler.TravelerSSRList) || []
  //             const travelerEmail = traveler.EmailID ? (Array.isArray(traveler.EmailID) ? traveler.EmailID[0] : traveler.EmailID) : traveler.Email ? (Array.isArray(traveler.Email) ? traveler.Email[0]?.EmailID : traveler.Email?.EmailID) : null
  //             const travelerPhone = traveler.PhoneNumber ? (Array.isArray(traveler.PhoneNumber) ? traveler.PhoneNumber[0]?.Number : traveler.PhoneNumber?.Number) : null                                              
                      
  //             let travelerPricing = pricingInfo.find(p => p?.PassengerTypeList.find(pt => pt?.Code === travelerType && pt.BookingTravelerRef === traveler?.Key)) || {};
  //             const category = `flight_${travelerPricing.Key}`
  //             const TotalPrice = parseFloat(travelerPricing?.TotalPrice?.replace("INR", "") || 0)
  //             const BasePrice = parseFloat(travelerPricing?.BasePrice?.replace("INR", "") || 0)
  //             const Taxes = parseFloat(travelerPricing?.Taxes?.replace("INR", "") || 0)
  //             console.log(travelerPricing)

  //             return ( 
  //               <div key={idx} className="bg-white rounded-3xl shadow-xl mb-8 overflow-hidden border border-slate-200 print:shadow-none print:border-none print:mb-4" >
                
  //               <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white">
  //                 <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
  //                   <div className="flex items-center gap-4">
  //                     <img src={urbaneLogo || "/placeholder.svg"} alt="Urbane Logo" className="h-12 w-auto" />
  //                     <div>
  //                       <h2 className="text-2xl font-bold">Flight Confirmation</h2>
  //                       <p className="text-blue-100">Booking Reference</p>
  //                     </div>
  //                   </div>
  //                   <div className="text-right">
  //                     <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
  //                       <p className="text-sm text-blue-100 mb-1">GDS PNR</p>
  //                       <p className="text-xl font-bold">{gdspnr}</p>
  //                       <p className="text-sm text-blue-100 mb-1 mt-2">Airline PNR</p>
  //                       <p className="text-lg font-semibold">{airlinepnr}</p>
  //                     </div>
  //                   </div>
  //                 </div>
  //               </div>

  //                {tickets.length > 0 && (
  //                 <div className="bg-gradient-to-r from-blue-300 to-indigo-400 text-white px-8 py-2">
  //                   <div className="flex flex-col justify-between items-end">
  //                     <div className="flex items-center">
  //                       <div>
  //                         <h2 className="text-xl font-bold">Ticket Number</h2>
  //                         <p className="text-blue-100">
  //                           {tickets[idx].TicketNumber}
  //                         </p>
  //                       </div>
  //                     </div>
  //                   </div>
  //                 </div>
  //                 )} 

  //                 <div className="p-8 space-y-8">
  //                   {/* Corporate & Project Information Section */}
  //                   {(productionInfo || projectInfo) && (
  //                     <div className="bg-slate-50 rounded-2xl p-6">
  //                       <div className="flex items-center gap-3 mb-6">
  //                         <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
  //                           <Building className="w-5 h-5 text-blue-600" />
  //                         </div>
  //                         <h3 className="text-2xl font-bold text-slate-800">Corporate & Project Information</h3>
  //                       </div>
  //                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
  //                         <div className="flex items-center gap-2">
  //                           <User className="w-5 h-5 text-blue-600" />
  //                           <span>Corporate Staff: {corporateStaff?.name || ""}</span>
  //                         </div>
  //                         <div className="flex items-center gap-2">
  //                           <Mail className="w-5 h-5 text-blue-600" />
  //                           <span>Email: {corporateStaff?.email || ""}</span>
  //                         </div>
  //                         <div className="flex items-center gap-2">
  //                           <Briefcase className="w-5 h-5 text-blue-600" />
  //                           <span>Production: {productionInfo?.name || ""}</span>
  //                         </div>
  //                         <div className="flex items-center gap-2">
  //                           <Building className="w-5 h-5 text-blue-600" />
  //                           <span>Project: {projectInfo?.name || ""}</span>
  //                         </div>
  //                       </div>
  //                       {gstInfo && (
  //                         <div className="mt-4">
  //                           <div className="flex items-center gap-2 mb-2">
  //                             <Shield className="w-5 h-5 text-blue-600" />
  //                             <span>GST Number: {gstInfo.number}</span>
  //                           </div>
  //                           <div className="flex items-center gap-2 mb-2">
  //                             <Building className="w-5 h-5 text-blue-600" />
  //                             <span>Company Name: {gstInfo.companyName}</span>
  //                           </div>
  //                           <div className="flex items-center gap-2 mb-2">
  //                             <MapPin className="w-5 h-5 text-blue-600" />
  //                             <span>GST Address: {gstInfo.address}</span>
  //                           </div>
  //                           <div className="flex items-center gap-2 mb-2">
  //                             <Mail className="w-5 h-5 text-blue-600" />
  //                             <span>GST Email: {gstInfo.email}</span>
  //                           </div>
  //                           <div className="flex items-center gap-2">
  //                             <Phone className="w-5 h-5 text-blue-600" />
  //                             <span>GST Phone: {gstInfo.phone}</span>
  //                           </div>
  //                         </div>
  //                       )}
  //                     </div>
  //                   )}                    
      
  //                   <div className="bg-slate-50 rounded-2xl p-6">                    
  //                     <div className="flex items-center gap-3 mb-6">
  //                       <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
  //                       <User className="w-5 h-5 text-blue-600" />
  //                       </div>
  //                       <h3 className="text-2xl font-bold text-slate-800">Passenger Information</h3>
  //                     </div>
  //                     <div className="overflow-x-auto">
  //                       <table className="w-full bg-white rounded-xl border border-slate-200">
  //                         <thead className="bg-slate-50">
  //                           <tr>
  //                             <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Full Name</th>
  //                             <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Contact Number</th>
  //                             <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Email Address</th>
  //                             <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Passenger Type</th>
  //                           </tr>
  //                         </thead>
  //                         <tbody className="divide-y divide-slate-200">                           
  //                           <tr key={idx} className="hover:bg-slate-50">
  //                             <td className="px-6 py-4 font-semibold text-slate-800">
  //                               {traveler?.Prefix || ""} {traveler?.FirstName || ""} {traveler?.LastName || ""}
  //                             </td>
  //                             <td className="px-6 py-4 text-slate-600">
  //                               {travelerPhone || "No phone available"}
  //                             </td>
  //                             <td className="px-6 py-4 text-slate-600">
  //                               {travelerEmail?.EmailID || "No email available"}
  //                             </td>
  //                             <td className="px-6 py-4">
  //                               <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
  //                                 {traveler?.TravelerType || "ADT"}
  //                               </span>
  //                             </td>
  //                           </tr>
  //                         </tbody>
  //                       </table>
  //                     </div>                          
  //                   </div> 

  //                   <div className="bg-gradient-to-r my-3 from-emerald-50 to-teal-50 rounded-xl p-6 border border-emerald-200">
  //                     <div className="flex items-center gap-3 mb-6">
  //                       <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
  //                         <CreditCard className="w-5 h-5 text-emerald-600" />
  //                       </div>
  //                       <h3 className="text-2xl font-bold text-slate-800">Pricing Details</h3>
  //                     </div>

  //                     <div className="grid md:grid-cols-3 gap-6">
  //                       <div className="bg-white rounded-xl p-4 border border-emerald-200">
  //                         <p className="text-sm text-slate-500 mb-1">Base Price</p>
  //                         <p className="text-xl font-bold text-slate-800">INR{BasePrice.toFixed(2)}</p>
  //                       </div>
  //                       <div className="bg-white rounded-xl p-4 border border-emerald-200">
  //                         <p className="text-sm text-slate-500 mb-1">Taxes & Fees</p>
  //                         <p className="text-xl font-bold text-slate-800"> INR{Taxes.toFixed(2)}</p>
  //                       </div>
  //                       <div className="bg-white rounded-xl p-4 border border-emerald-200">
  //                         <p className="text-sm text-slate-500 mb-1">Total Amount</p>
  //                         <p className="text-2xl font-bold text-emerald-600"> INR{TotalPrice.toFixed(2)}</p>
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
  //                                     "/placeholder.svg?height=40&width=40&text=" + (segment?.Carrier || "")
  //                                   }
  //                                   alt={`${segment?.Carrier}`}
  //                                   className="object-contain"
  //                                   onError={(e) => {
  //                                     e.target.src =
  //                                       "/placeholder.svg?height=40&width=40&text=" + (segment?.Carrier || "")
  //                                   }}
  //                                 />
  //                               </div>
  //                               <div>
  //                                 <p className="text-lg font-bold text-slate-800">
  //                                   {segment?.Carrier || ""} {segment?.FlightNumber || ""}
  //                                 </p>
  //                                 <p className="text-slate-600">
  //                                   {segment?.Origin || ""} → {segment?.Destination || ""}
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
  //                                   {segment?.Carrier || ""} {segment?.FlightNumber || ""}
  //                                 </div>
  //                               </td>
  //                               <td className="px-6 py-4 text-slate-600">
  //                                 {segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : ""}
  //                               </td>
  //                               <td className="px-6 py-4 text-slate-600">
  //                                 {segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : ""}
  //                               </td>
  //                               <td className="px-6 py-4 text-slate-600">{segment?.TravelTime || ""} min</td>
  //                               <td className="px-6 py-4">
  //                                 <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
  //                                   {segment?.CabinClass || ""}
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
  //                               <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">Price</th>
  //                             </tr>
  //                           </thead>
  //                           <tbody className="divide-y divide-slate-200">
  //                             {optionalServices.map((service, idx) => (
  //                               <tr key={idx} className="hover:bg-slate-50">
  //                                 <td className="px-6 py-4 text-slate-800">
  //                                   {service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || ""}
  //                                 </td>
  //                                 <td className="px-6 py-4 text-right font-semibold text-slate-800">
  //                                   {service?.TotalPrice || ""}
  //                                 </td>
  //                               </tr>
  //                             ))}
  //                             <tr className="bg-slate-50 font-semibold">
  //                               <td className="px-6 py-4 text-slate-800">Total Services</td>
  //                               <td className="px-6 py-4 text-right text-slate-800">
  //                                 {optionalServiceTotal?.TotalPrice || ""}
  //                               </td>
  //                             </tr>
  //                           </tbody>
  //                         </table>
  //                       </div>
  //                     </div>
  //                   )} 
  //                 </div>   

  //                 <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6 mx-8 border border-purple-100">
  //                   <div className="flex items-center gap-3 mb-6">
  //                     <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
  //                       <Plus className="w-5 h-5 text-purple-600" />
  //                     </div>
  //                     <h3 className="text-2xl font-bold text-slate-800">Add Charges</h3>
  //                   </div>

  //                   <div className="space-y-4">
  //                     {bookingTravelers.map((traveler, travelerIndex) => {
  //                       const travelerType = traveler?.TravelerType || "ADT"
  //                       let travelerPricing = pricingInfo.find(p => p?.PassengerTypeList.find(pt => pt?.Code === travelerType && pt.BookingTravelerRef === traveler?.Key)) || {};
  //                       const category = `flight_${travelerPricing.Key}`
  //                       const baseAmount = parseFloat(travelerPricing?.TotalPrice?.replace("INR", "") || 0)
  //                       const label = `Flight Price for ${traveler?.FirstName || ""} ${traveler?.LastName || ""}`                   
  //                       console.log(" traveler ", traveler)
  //                       console.log("travelerPricing ",travelerPricing)
  //                       return (
  //                         <MarkupInput
  //                           key={category}
  //                           label={label}  
  //                           category={category}
  //                           baseAmount={baseAmount}
  //                           icon={Plane}
  //                           locatorCode={locatorCode}
  //                         />
  //                       )
  //                     })}

  //                     {optionalServices.map((service, idx) => {
  //                       const baseAmount = parseFloat(service.TotalPrice?.replace("INR", "") || 0)
  //                       const label = service["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "Additional Service"
  //                       const category = `optional_${service.Key || idx}`

  //                       return (
  //                         <MarkupInput
  //                           key={category}
  //                           label={label}
  //                           category={category}
  //                           baseAmount={baseAmount}
  //                           icon={Gift}
  //                           locatorCode={locatorCode}
  //                         />
  //                       )
  //                     })}
  //                   </div>

  //                   <button
  //                     onClick={() => handleSaveMarkup(locatorCode)}
  //                     disabled={isLoading || isMarkupSaved[locatorCode]}
  //                     className="w-full mt-4 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-medium py-3 rounded-lg transition duration-300 flex items-center justify-center"
  //                   >
  //                     <Save className="w-4 h-4 mr-2" />
  //                     {isLoading ? "Saving..." : "Save Settings"}
  //                   </button>

  //                   {isMarkupSaved[locatorCode] && (
  //                     <div className="mt-4 bg-white rounded-xl p-6 border border-purple-200">
  //                       <div className="flex items-center gap-3 mb-4">
  //                         <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
  //                           <Award className="w-4 h-4 text-purple-600" />
  //                         </div>
  //                         <h4 className="text-lg font-semibold text-slate-800">Upload Supporting Document</h4>
  //                       </div>
  //                       <div className="flex flex-col md:flex-row gap-4">
  //                         <input
  //                           type="file"
  //                           accept="image/*"
  //                           onChange={(e) => handleImageChange(locatorCode, e)}
  //                           disabled={uploadedImages[locatorCode]}
  //                           className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
  //                         />
  //                         <button
  //                           onClick={() => handleUploadImage(locatorCode)}
  //                           disabled={isUploading[locatorCode] || !imageFiles[locatorCode] || uploadedImages[locatorCode]}
  //                           className={`px-6 py-2 text-white rounded-md transition ${
  //                             isUploading[locatorCode] || !imageFiles[locatorCode] || uploadedImages[locatorCode]
  //                               ? 'bg-gray-400 cursor-not-allowed'
  //                               : 'bg-purple-600 hover:bg-purple-700'
  //                           }`}
  //                         >
  //                           {isUploading[locatorCode] ? 'Uploading...' : 'Upload Image'}
  //                         </button>
  //                       </div>
  //                       {uploadedImages[locatorCode] && (
  //                         <div className="mt-4">
  //                           <p className="text-sm text-green-600 mb-2">
  //                             Image uploaded to: {uploadedImages[locatorCode]}
  //                           </p>
  //                           <img
  //                             src={uploadedImages[locatorCode]}
  //                             alt="Uploaded Document"
  //                             className="max-w-full h-auto rounded-md border border-gray-200"
  //                             onError={(e) => {
  //                               e.target.src = "/placeholder.svg?height=200&width=200&text=Image+Not+Found"
  //                             }}
  //                           />
  //                         </div>
  //                       )}
  //                     </div>
  //                   )}
  //                 </div>

  //                 <div className="bg-slate-50 p-6 print:hidden">
  //                   <div className="flex flex-wrap gap-4 justify-center">                   
  //                     <button
  //                         onClick={() =>
  //                           generateFlightInvoicePDF(
  //                             recordData,
  //                             locatorCode,
  //                             bookingTravelers,
  //                             segments,
  //                             gdspnr,
  //                             airlinepnr,
  //                             airReservations,
  //                             optionalServices,
  //                             optionalServiceTotal,
  //                           )
  //                         }
  //                         disabled={!uploadedImages[locatorCode]}
  //                         className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
  //                       >
  //                         <Download className="w-5 h-5" />
  //                         Download PDF
  //                       </button>

  //                       <button
  //                         onClick={() =>
  //                           generateFlightInvoicePDFNoPrice(
  //                             recordData,
  //                             locatorCode,
  //                             bookingTravelers,
  //                             segments,
  //                             gdspnr,
  //                             airlinepnr,
  //                           )
  //                         }
  //                         disabled={!uploadedImages[locatorCode]}
  //                         className="flex items-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
  //                       >
  //                         <Download className="w-5 h-5" />
  //                         Download PDF (No Price)
  //                       </button>

  //                       <button
  //                       onClick={() => handleSendToWhatsAppGroup(locatorCode)}
  //                       disabled={!uploadedImages[locatorCode]}
  //                       className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-green-600 hover:bg-green-700"}`}
  //                     >
  //                       <Share2 className="w-5 h-5" />
  //                       Send to WhatsApp Group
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
  //                         disabled={data.isCancelled || data.isCancelling || !uploadedImages[locatorCode]}
  //                         className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
  //                           data.isCancelled || data.isCancelling || !uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-red-600 hover:bg-red-700"
  //                         }`}
  //                       >
  //                         {data.isCancelling ? (
  //                           <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
  //                         ) : (
  //                           <XCircle className="w-5 h-5" />
  //                         )}
  //                         {data.isCancelling ? "Cancelling..." : "Cancel Booking"}
  //                       </button>

  //                       {data.isCancelled && (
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
  //             )})
    
  //         <div className="text-center mt-12 print:hidden">
  //           <Link
  //             to="/"
  //             className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold text-lg transition-colors duration-200 group"
  //           >
  //             <MapPin className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
  //             Return to Homepage
  //           </Link>
  //         </div>
  //           })}      
  //       </div>
  //     </div>
  //   </div>
  // )

  // tickets = your tickets array
// travelers = bookingTravelers array from map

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
        setTickets(response.data?.searchRequests?.flightBookingList?.[0]?.Tickets)        
        flightBookings.forEach((booking, index) => {
          const locatorCode =
            booking?.ProviderReservationInfo?.LocatorCode || `unknown_${index}`;

          const optionalServices = Array.isArray(booking?.OptionalServices)
            ? booking.OptionalServices
            : [];

          const optionalServiceTotalValue = optionalServices.reduce((sum, s) => {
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
            optionalServiceTotal: {
              TotalPrice: optionalServiceTotalValue + "INR",
            },
            airReservations: [
              {
                "air:AirPricingInfo": booking?.AirPricingInfo || [],
                "air:AirSegment": booking?.AirSegmentList || [],
              },
            ],
            gdspnr: locatorCode,
            airlinepnr:
              response.data?.searchRequests?.airlineLocatorCodes?.[index] || "",
            freeSeats: booking?.FreeSeats || [],
            isCancelled: false,
            isCancelling: false,
          };
        });
        setRecordData(newRecordData);
        setUniversalRecords(flightBookings);
        setIsUniversalRecord(true)
        const searchRequests = response.data?.searchRequests || {}
        setCorporateStaff({
          name: searchRequests?.staffId ? searchRequests?.StaffDetails?.name : "", 
          email: searchRequests?.staffId ? searchRequests?.StaffDetails?.email : "",  
        })
        setProductionInfo( searchRequests?.ProductionId ? {
          name: searchRequests?.ProductionId ? searchRequests?.Productions?.productionName : "" 
        } : null)
        setProjectInfo(searchRequests?.ProjectId ? {
          name: searchRequests?.ProjectId ? searchRequests.Projects?.name : "" 
        } : null)

        if (searchRequests?.ProductionId && searchRequests?.Productions?.gstDetails) {
          const { gstArea, gstCity, gstPostalCode, gstCompanyName, gstAddress, gstEmail, gstPhoneNumber } =
            searchRequests?.Productions?.gstDetails;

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

  const getSeatForSegment = (segmentKey, freeSeats, optionalServices, travelerKey) => {
    const seatService = optionalServices.find(
      service =>
        service.Type === "PreReservedSeatAssignment" &&
        service?.["common_v52_0:ServiceData"]?.AirSegmentRef === segmentKey &&
        service.BookingTravelerRef === travelerKey
    )

    const free = Array.isArray(freeSeats) ? freeSeats : freeSeats ? [freeSeats] : []
    const freeSeat = free.find(seat => seat.SegmentRef === segmentKey && seat.BookingTravelerRef === travelerKey)

    return seatService?.["common_v52_0:ServiceData"]?.Data || freeSeat?.Seat || "Preferred Seats"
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

      // Check flight markups
      const pricingTypes = new Set(bookingTravelers.map(t => t.TravelerType || "ADT"));
      pricingTypes.forEach(type => {
        let pricingInfo = null
        for (const reservation of airReservations) {
          const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"]) ? reservation["air:AirPricingInfo"] : [reservation["air:AirPricingInfo"]]
          pricingInfo = pricingInfos.find(p => p?.["air:PassengerType"]?.Code === type)
          if (pricingInfo) break
        }

        const category = `flight_${pricingInfo?.Key}`
        const base = parseFloat(pricingInfo?.TotalPrice.replace("INR", "") || 0)
        const sell = markupData[locatorCode]?.[category] ?? base
        if (sell < base) {
          allAssigned = false
          setError(`Sell price for type ${type} must be at least ₹${base.toLocaleString()}`)
        }
      })

      // Check optional markups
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
      const respCreateReservation = JSON.parse(sessionStorage.getItem("respCreateReservation") || "{}")

      const requestData = {
        flights: flightData,
        optionals: optionalData,
        bookingContext,
        respCreateReservation
      };
      const responseSellPrice = await saveCorporateSellPrice(requestData);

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

  const handleImageChange = (compositeKey, e) => {
    const file = e.target.files[0]
    if (file) {
      setImageFiles(prev => ({ ...prev, [compositeKey]: file }))
    }
  }

  const handleUploadImage = async (compositeKey) => {
    const file = imageFiles[compositeKey];
    if (!file) {
      setError("No image selected");
      setTimeout(() => setError(""), 3000);
      return;
    }

    setIsUploading(prev => ({ ...prev, [compositeKey]: true }));

    try {
      const formData = new FormData();
      formData.append("image", file, `${compositeKey}_${file.name}`);

      const res = await fetch("http://192.168.1.31:3000/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json()
      console.log("Server response:", data);

      if (data.success) {
        setUploadedImages(prev => ({ ...prev, [compositeKey]: data.path }));
        setSuccessMessage(`Image uploaded successfully!`);
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        throw new Error(data.message || "Upload failed");
      }
    } catch (err) {
      setError(`Failed to upload image: ${err.message}`);
      setTimeout(() => setError(""), 3000);
    } finally {
      setIsUploading(prev => ({ ...prev, [compositeKey]: false }));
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

  function getTravelerTickets(travelerKey, tickets) {
    return (tickets || []).filter(ticket => ticket.BookingTravelerRef === travelerKey);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 pt-16 print:bg-white">
    
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
  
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
                const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                  ? reservation["air:AirPricingInfo"]
                  : [reservation["air:AirPricingInfo"]];
                pricingInfos.forEach((pricing) => {
                  totalBase += parseFloat(pricing?.BasePrice?.replace("INR", "") || 0);
                  totalTaxes += parseFloat(pricing?.Taxes?.replace("INR", "") || 0);
                  totalAmount += parseFloat(pricing?.TotalPrice?.replace("INR", "") || 0);
                });
              });

              const uniquePricing = [];
              const pricingCounts = {};
              const travelerPricingMap = {};
              bookingTravelers.forEach(traveler => {
                const type = traveler.TravelerType || "ADT";
                pricingCounts[type] = (pricingCounts[type] || 0) + 1;
                let travelerPricing = pricingInfo.find(p => p?.PassengerTypeList?.Code === type);
                travelerPricingMap[traveler.Key || `key_${recordIndex}`] = travelerPricing;
                if (!uniquePricing.find(up => up.Key === travelerPricing.Key)) {
                  uniquePricing.push(travelerPricing);
                }
                console.log("traveler ", traveler);
              });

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

              return (
                <div key={recordIndex} className="bg-white rounded-3xl shadow-xl mb-8 overflow-hidden border border-slate-200 print:shadow-none print:border-none print:mb-4">            
                
                  <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6 mx-8 border border-purple-100">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                        <Plus className="w-5 h-5 text-purple-600" />
                      </div>
                      <h3 className="text-2xl font-bold text-slate-800">Add Charges</h3>
                    </div>

                    <div className="space-y-4">
                      {uniquePricing.map((p, pIdx) => {
                        console.log("pIdx ", p)
                        const type = p?.["air:PassengerType"]?.Code || "ADT";
                        const quantity = pricingCounts[type] || 1;
                        const label = `Flight Price for ${type} (x${quantity})`;
                        const category = `flight_${pIdx}`;
                        const baseAmount = parseFloat(p.TotalPrice.replace("INR", "") || 0);
                        return (
                          <MarkupInput
                            key={category}
                            label={label}
                            category={category}
                            baseAmount={baseAmount}
                            icon={Plane}
                            locatorCode={locatorCode}
                          />
                        );
                      })}

                      {optionalServices.map((service, idx) => {
                        const baseAmount = parseFloat(service.TotalPrice.replace("INR", "") || 0)
                        const label = service["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "Additional Service"
                        const category = `optional_${service.Key}`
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
                      bookingTravelers.map((traveler, idx) => {
                        const travelerKey = traveler.Key || `key_${idx}`;
                        const compositeKey = `${locatorCode}_${travelerKey}`;
                        const travelerName = `${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}`;
                        return (
                          <div key={idx} className="mt-4 bg-white rounded-xl p-6 border border-purple-200">
                            <div className="flex items-center gap-3 mb-4">
                              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                                <Award className="w-4 h-4 text-purple-600" />
                              </div>
                              <h4 className="text-lg font-semibold text-slate-800">Upload Supporting Document for {travelerName}</h4>
                            </div>
                            <div className="flex flex-col md:flex-row gap-4">
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleImageChange(compositeKey, e)}
                                disabled={!!uploadedImages[compositeKey]}
                                className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                              />
                              <button
                                onClick={() => handleUploadImage(compositeKey)}
                                disabled={isUploading[compositeKey] || !imageFiles[compositeKey] || !!uploadedImages[compositeKey]}
                                className={`px-6 py-2 text-white rounded-md transition ${
                                  isUploading[compositeKey] || !imageFiles[compositeKey] || !!uploadedImages[compositeKey]
                                    ? 'bg-gray-400 cursor-not-allowed'
                                    : 'bg-purple-600 hover:bg-purple-700'
                                }`}
                              >
                                {isUploading[compositeKey] ? 'Uploading...' : 'Upload Image'}
                              </button>
                            </div>
                            {uploadedImages[compositeKey] && (
                              <div className="mt-4 text-sm text-green-600">
                                Image uploaded successfully for {travelerName}
                              </div>
                            )}
                            <div className="mt-4 flex flex-wrap gap-4">
                              <button
                                onClick={() => generateFlightInvoicePDF(recordData, locatorCode, traveler, segments, gdspnr, airlinepnr, airReservations, optionalServices, optionalServiceTotal)}
                                disabled={!uploadedImages[compositeKey]}
                                className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!uploadedImages[compositeKey] ? "bg-slate-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"}`}
                              >
                                <Download className="w-5 h-5" />
                                Download PDF
                              </button>
                              <button
                                onClick={() => generateFlightInvoicePDFNoPrice(locatorCode, traveler, segments, gdspnr, airlinepnr)}
                                disabled={!uploadedImages[compositeKey]}
                                className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!uploadedImages[compositeKey] ? "bg-slate-400 cursor-not-allowed" : "bg-teal-600 hover:bg-teal-700"}`}
                              >
                                <Download className="w-5 h-5" />
                                Download PDF (No Price)
                              </button>
                              <button
                                onClick={() => handleGenerateAccountantPDF(locatorCode, traveler)}
                                disabled={!uploadedImages[compositeKey]}
                                className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!uploadedImages[compositeKey] ? "bg-slate-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700"}`}
                              >
                                <Download className="w-5 h-5" />
                                Download Accountant PDF
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div className="bg-slate-50 p-6 print:hidden mx-8 mb-8 rounded-xl">
                    <div className="flex flex-wrap gap-4 justify-center">
                      <button
                        onClick={() => handleSendToWhatsAppGroup(locatorCode)}
                        disabled={!allUploaded}
                        className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!allUploaded ? "bg-slate-400 cursor-not-allowed" : "bg-green-600 hover:bg-green-700"}`}
                      >
                        <Share2 className="w-5 h-5" />
                        Send to WhatsApp Group
                      </button>

                      <button
                        onClick={handlePrintTicket}
                        disabled={!allUploaded}
                        className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!allUploaded ? "bg-slate-400 cursor-not-allowed" : "bg-slate-600 hover:bg-slate-700"}`}
                      >
                        <Printer className="w-5 h-5" />
                        Print Ticket
                      </button>

                      <button
                        onClick={() => handleAirTicketing(locatorCode)}
                        disabled={isGenerating[locatorCode] || !allUploaded}
                        className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                          isGenerating[locatorCode] || !allUploaded ? "bg-slate-400 cursor-not-allowed" : "bg-purple-600 hover:bg-purple-700"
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
                          disabled={data.isCancelled || data.isCancelling || !allUploaded}
                          className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                            data.isCancelled || data.isCancelling || !allUploaded ? "bg-slate-400 cursor-not-allowed" : "bg-red-600 hover:bg-red-700"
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
              );
            })}
        
        </div>
      </div>
    </div>
  );
}
