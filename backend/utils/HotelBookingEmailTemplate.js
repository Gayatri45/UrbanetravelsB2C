const generateBookingEmailTemplate = (booking) => {
  const { holder, hotel, reference, creationDate, totalNet, currency, taxes } = booking;
  const fullName = `${holder.name} ${holder.surname}`;
  const checkIn = hotel.checkIn || 'N/A';
  const checkOut = hotel.checkOut || 'N/A';
  const hotelName = hotel.name || 'Unknown Hotel';
  const destination = hotel.destinationName || 'N/A';

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Booking Confirmation - UrbanTravels</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: Verdana, Arial, sans-serif; background-color: #FFF7ED; line-height: 1.6;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 30px auto; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
        <tr>
          <td style="padding: 20px; text-align: center; background: linear-gradient(135deg, #F97316, #F59E0B); border-top-left-radius: 12px; border-top-right-radius: 12px;">
            <img src="https://urbanetravels.com/assets/logo-B5NpkEZW.png" alt="UrbanTravels Logo" style="max-width: 160px; height: auto; display: block; margin: 0 auto;">
          </td>
        </tr>
        <tr>
          <td style="padding: 40px 30px;">
            <h1 style="font-size: 26px; color: #F97316; margin: 0 0 20px; text-align: center; font-weight: 600;">Booking Confirmation</h1>
            <p style="font-size: 16px; color: #4B5563; line-height: 1.6; margin: 0 0 20px;">
              Dear ${fullName},
            </p>
            <p style="font-size: 16px; color: #4B5563; line-height: 1.6; margin: 0 0 20px;">
              Thank you for booking with UrbanTravels! Your hotel reservation has been successfully confirmed. Below are the details of your booking:
            </p>
            <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
              <tr style="background-color: #FFF7ED;">
                <th style="padding: 12px; border: 1px solid #FEE9D4; text-align: left; color: #F97316; font-weight: 600;">Booking Reference</th>
                <td style="padding: 12px; border: 1px solid #FEE9D4; color: #4B5563;">${reference}</td>
              </tr>
              <tr>
                <th style="padding: 12px; border: 1px solid #FEE9D4; text-align: left; color: #F97316; font-weight: 600;">Hotel Name</th>
                <td style="padding: 12px; border: 1px solid #FEE9D4; color: #4B5563;">${hotelName}</td>
              </tr>
              <tr style="background-color: #FFF7ED;">
                <th style="padding: 12px; border: 1px solid #FEE9D4; text-align: left; color: #F97316; font-weight: 600;">Destination</th>
                <td style="padding: 12px; border: 1px solid #FEE9D4; color: #4B5563;">${destination}</td>
              </tr>
              <tr>
                <th style="padding: 12px; border: 1px solid #FEE9D4; text-align: left; color: #F97316; font-weight: 600;">Check-In Date</th>
                <td style="padding: 12px; border: 1px solid #FEE9D4; color: #4B5563;">${checkIn}</td>
              </tr>
              <tr style="background-color: #FFF7ED;">
                <th style="padding: 12px; border: 1px solid #FEE9D4; text-align: left; color: #F97316; font-weight: 600;">Check-Out Date</th>
                <td style="padding: 12px; border: 1px solid #FEE9D4; color: #4B5563;">${checkOut}</td>
              </tr>
              <tr>
                <th style="padding: 12px; border: 1px solid #FEE9D4; text-align: left; color: #F97316; font-weight: 600;">Total Amount</th>
                <td style="padding: 12px; border: 1px solid #FEE9D4; color: #4B5563;">${totalNet} ${currency}</td>
              </tr>
              <tr>
                <th style="padding: 12px; border: 1px solid #FEE9D4; text-align: left; color: #F97316; font-weight: 600;">Taxes</th>
                <td style="padding: 12px; border: 1px solid #FEE9D4; color: #4B5563;">${taxes} ${currency}</td>
              </tr>
              <tr style="background-color: #FFF7ED;">
                <th style="padding: 12px; border: 1px solid #FEE9D4; text-align: left; color: #F97316; font-weight: 600;">Booking Date</th>
                <td style="padding: 12px; border: 1px solid #FEE9D4; color: #4B5563;">${creationDate}</td>
              </tr>
            </table>
            <p style="font-size: 16px; color: #4B5563; line-height: 1.6; margin: 0 0 20px;">
              We hope you have a wonderful stay! If you have any questions or need assistance, please contact our support team at <a href="mailto:support@urbantravels.com" style="color: #F97316; text-decoration: none; font-weight: 500;">support@urbantravels.com</a>.
            </p>
            <p style="font-size: 16px; color: #4B5563; line-height: 1.6; margin: 0;">
              Regards,<br>
              <strong style="color: #F97316;">UrbanTravels Team</strong>
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding: 20px; text-align: center; background: linear-gradient(135deg, #F97316, #F59E0B); border-bottom-left-radius: 12px; border-bottom-right-radius: 12px;">
            <p style="font-size: 12px; color: #ffffff; margin: 0; line-height: 1.5;">
              UrbanTravels © ${new Date().getFullYear()} | 
              <a href="https://www.urbantravels.com" style="color: #FFF7ED; text-decoration: none;">www.urbantravels.com</a>
            </p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
};

module.exports = { generateBookingEmailTemplate };