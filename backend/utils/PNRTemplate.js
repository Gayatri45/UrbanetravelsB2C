const moment = require('moment');

const generatePNREmailTemplate = (airCreateReservationRsp) => {
  // Extract UniversalRecord
  const universalRecord = airCreateReservationRsp['universal:UniversalRecord'];
  const airReservation = universalRecord['air:AirReservation'];
  const providerReservationInfo = universalRecord['universal:ProviderReservationInfo'];
  const supplierLocator = airReservation?.['common_v52_0:SupplierLocator'];
  const airSegments = Array.isArray(airReservation?.['air:AirSegment'])
    ? airReservation['air:AirSegment']
    : [airReservation?.['air:AirSegment']].filter(Boolean);
  const airPricingInfos = Array.isArray(airReservation?.['air:AirPricingInfo'])
    ? airReservation['air:AirPricingInfo']
    : [airReservation?.['air:AirPricingInfo']].filter(Boolean);
  const bookingTravelers = Array.isArray(universalRecord['common_v52_0:BookingTraveler'])
    ? universalRecord['common_v52_0:BookingTraveler']
    : [universalRecord['common_v52_0:BookingTraveler']].filter(Boolean);

  // Build traveler details table
  const travelerRows = bookingTravelers.map(traveler => {
    const name = traveler['common_v52_0:BookingTravelerName'] || {};
    const phone = Array.isArray(traveler['common_v52_0:PhoneNumber'])
      ? traveler['common_v52_0:PhoneNumber'][0]
      : traveler['common_v52_0:PhoneNumber'] || {};
    const email = Array.isArray(traveler['common_v52_0:Email'])
      ? traveler['common_v52_0:Email'][0]
      : traveler['common_v52_0:Email'] || {};
    const address = Array.isArray(traveler['common_v52_0:Address'])
      ? traveler['common_v52_0:Address'][0]
      : traveler['common_v52_0:Address'] || {};

    // Ensure address fields are properly accessed
    const addressLine = [
      address['common_v52_0:AddressName'] || 'N/A',
      address['common_v52_0:Street'] || 'N/A',
      address['common_v52_0:City'] || 'N/A',
      address['common_v52_0:State'] || 'N/A',
      address['common_v52_0:PostalCode'] || 'N/A',
      address['common_v52_0:Country'] || 'N/A'
    ].filter(field => field !== 'N/A').join(', ');

    return `
      <tr>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${traveler.TravelerType || 'N/A'}</td>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${name.Prefix || ''} ${name.First || ''} ${name.Last || ''}</td>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${phone.Number || 'N/A'}</td>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${email.EmailID || 'N/A'}</td>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${addressLine}</td>
      </tr>
    `;
  }).join('');

  // Build air segment details table
  const segmentRows = airSegments.map(segment => {
    const departureTime = segment.DepartureTime
      ? moment(segment.DepartureTime).format('DD MMM YYYY, hh:mm A z')
      : 'N/A';
    const arrivalTime = segment.ArrivalTime
      ? moment(segment.ArrivalTime).format('DD MMM YYYY, hh:mm A z')
      : 'N/A';

    return `
      <tr>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${segment.Carrier || 'N/A'} ${segment.FlightNumber || 'N/A'}</td>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${segment.Origin || 'N/A'} to ${segment.Destination || 'N/A'}</td>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${departureTime}</td>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${arrivalTime}</td>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${segment.CabinClass || 'N/A'}</td>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${segment['air:FlightDetails']?.OriginTerminal || 'N/A'} / ${segment['air:FlightDetails']?.DestinationTerminal || 'N/A'}</td>
      </tr>
    `;
  }).join('');

  // Build pricing details table
  const pricingRows = airPricingInfos.map(pricing => `
      <tr>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${pricing.TotalPrice || 'N/A'}</td>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${pricing.BasePrice || 'N/A'}</td>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${pricing.Taxes || 'N/A'}</td>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${pricing.Refundable || 'N/A'}</td>
      </tr>
  `).join('');

  // Return the HTML template
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Flight Booking Confirmation - Urbane Travels</title>
      <style>
        body { margin: 0; padding: 0; font-family: Verdana, Arial, sans-serif; background-color: #FFF7ED; line-height: 1.6; }
        .container { max-width: 600px; margin: 30px auto; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
        .header { padding: 20px; text-align: center; background: linear-gradient(135deg, #F97316, #F59E0B); border-top-left-radius: 12px; border-top-right-radius: 12px; }
        .header img { max-width: 160px; height: auto; display: block; margin: 0 auto; }
        .content { padding: 40px 30px; }
        .content h1 { font-size: 26px; color: #F97316; margin: 0 0 20px; text-align: center; font-weight: 600; }
        .content h2 { font-size: 20px; color: #F97316; margin: 20px 0 10px; font-weight: 600; }
        .content p { font-size: 16px; color: #4B5563; line-height: 1.6; margin: 0 0 20px; }
        .highlight { color: #F97316; font-weight: bold; }
        .info-box { background-color: #FFF7ED; padding: 15px; border-radius: 8px; margin: 20px 0; }
        .info-box .label { font-size: 14px; color: #F97316; font-weight: 600; margin-bottom: 5px; }
        .info-box .value { font-size: 16px; color: #4B5563; font-weight: 500; }
        .table-container { margin: 20px 0; }
        .table-container table { width: 100%; border-collapse: collapse; }
        .table-container th { background-color: #FFF7ED; color: #F97316; font-weight: 600; font-size: 14px; padding: 12px; border: 1px solid #E5E7EB; text-align: left; }
        .table-container td { font-size: 14px; color: #4B5563; padding: 12px; border: 1px solid #E5E7EB; }
        .button { display: inline-block; padding: 12px 24px; background-color: #F97316; color: #ffffff; text-decoration: none; border-radius: 6px; font-size: 16px; font-weight: 500; text-align: center; margin: 30px auto; }
        .footer { padding: 20px; text-align: center; background: linear-gradient(135deg, #F97316, #F59E0B); border-bottom-left-radius: 12px; border-bottom-right-radius: 12px; }
        .footer p { font-size: 12px; color: #ffffff; margin: 0; line-height: 1.5; }
        .footer a { color: #FFF7ED; text-decoration: none; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <img src="https://urbanetravels.com/assets/logo-B5NpkEZW.png" alt="Urbane Travels Logo">
        </div>
        <div class="content">
          <h1>Flight Booking Confirmation</h1>
          <p>Dear Traveler,</p>
          <p>Your flight booking with <span class="highlight">Urbane Travels</span> has been successfully confirmed. Below are the details of your reservation.</p>
          
          <div class="info-box">
            <div class="label">PNR Locator Code</div>
            <div class="value">${universalRecord.LocatorCode || 'N/A'}</div>
          </div>
          <div class="info-box">
            <div class="label">GDS Code</div>
            <div class="value">${providerReservationInfo?.LocatorCode || 'N/A'}</div>
          </div>
          <div class="info-box">
            <div class="label">AIR PNR</div>
            <div class="value">${supplierLocator?.SupplierLocatorCode || 'N/A'}</div>
          </div>

          <h2>Traveler Details</h2>
          <div class="table-container">
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Address</th>
                </tr>
              </thead>
              <tbody>
                ${travelerRows || '<tr><td colspan="5" style="text-align: center; padding: 12px;">No traveler data available</td></tr>'}
              </tbody>
            </table>
          </div>

          <h2>Flight Details</h2>
          <div class="table-container">
            <table>
              <thead>
                <tr>
                  <th>Flight</th>
                  <th>Route</th>
                  <th>Departure</th>
                  <th>Arrival</th>
                  <th>Cabin Class</th>
                  <th>Terminals (Origin/Destination)</th>
                </tr>
              </thead>
              <tbody>
                ${segmentRows || '<tr><td colspan="6" style="text-align: center; padding: 12px;">No flight data available</td></tr>'}
              </tbody>
            </table>
          </div>

          <h2>Pricing Details</h2>
          <div class="table-container">
            <table>
              <thead>
                <tr>
                  <th>Total Price</th>
                  <th>Base Price</th>
                  <th>Taxes</th>
                  <th>Refundable</th>
                </tr>
              </thead>
              <tbody>
                ${pricingRows || '<tr><td colspan="4" style="text-align: center; padding: 12px;">No pricing data available</td></tr>'}
              </tbody>
            </table>
          </div>

          <p>Please review the details above and contact our support team if you have any questions or need further assistance.</p>
          <p style="text-align: center;">
            <a href="https://urbanetravels.com/contact" class="button">Contact Support</a>
          </p>
          <p>Regards,<br><strong class="highlight">Urbane Travels Team</strong></p>
        </div>
        <div class="footer">
          <p>Urbane Travels © ${new Date().getFullYear()} | <a href="https://www.urbanetravels.com">www.urbanetravels.com</a></p>
        </div>
      </div>
    </body>
    </html>
  `;
};

module.exports = { generatePNREmailTemplate };