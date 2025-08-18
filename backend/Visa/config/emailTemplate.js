const generateEmailTemplate = ({
    applicationId,
    totalFee,
    driveFolderLink,
    applicantName,
    visaType = "N/A",
    country = "N/A",
  }) => {
    const baseUrl = process.env.NODE_ENV === "production"
      ? "https://www.urbanetravels.com" // Production domain
      : "http://localhost:2025";
  
    // Direct logo URL (replace with your actual logo URL)
    const logoUrl = "https://www.urbanetravels.com/assets/logo-B5NpkEZW.png"; // Placeholder; replace with actual logo URL
  
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Visa Application Confirmation</title>
      <style>
        @media only screen and (max-width: 600px) {
          .container { width: 100% !important; }
          .button { padding: 10px 20px !important; font-size: 14px !important; }
          .details-table td { display: block; width: 100% !important; text-align: left !important; padding: 8px 0 !important; }
        }
      </style>
    </head>
    <body style="margin: 0; padding: 0; font-family: 'Helvetica Neue', Arial, sans-serif; background-color: #f4f4f9; line-height: 1.6;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 30px auto; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
        <!-- Header -->
        <tr>
          <td style="padding: 20px; text-align: center; background: linear-gradient(135deg, #1E3A8A, #3B82F6); border-top-left-radius: 12px; border-top-right-radius: 12px;">
            <img src="${logoUrl}" alt="UrbanTravel Visa Services Logo" style="max-width: 160px; height: auto; display: block; margin: 0 auto;">
          </td>
        </tr>
        <!-- Body -->
        <tr>
          <td style="padding: 40px 30px;">
            <h1 style="font-size: 26px; color: #1E3A8A; margin: 0 0 20px; text-align: center; font-weight: 600;">Application Submitted Successfully!</h1>
            <p style="font-size: 16px; color: #4B5563; line-height: 1.6; margin: 0 0 20px;">
              Dear ${applicantName || "Valued Applicant"},
            </p>
            <p style="font-size: 16px; color: #4B5563; line-height: 1.6; margin: 0 0 30px;">
              Congratulations! Your visa application (<strong>${applicationId}</strong>) for <strong>${visaType}</strong> to <strong>${country}</strong> has been successfully submitted. Thank you for trusting UrbanTravel Visa Services.
            </p>
            <!-- Details Table -->
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="details-table" style="background-color: #FEF3C7; border: 1px solid #FBBF24; border-radius: 8px; padding: 20px; margin-bottom: 30px;">
              <tr>
                <td style="font-size: 14px; color: #4B5563; padding: 10px; font-weight: 600; width: 40%;">Application ID:</td>
                <td style="font-size: 14px; color: #1E3A8A; padding: 10px; font-weight: 500;">${applicationId}</td>
              </tr>
              <tr>
                <td style="font-size: 14px; color: #4B5563; padding: 10px; font-weight: 600; width: 40%;">Visa Type:</td>
                <td style="font-size: 14px; color: #1E3A8A; padding: 10px; font-weight: 500;">${visaType}</td>
              </tr>
              <tr>
                <td style="font-size: 14px; color: #4B5563; padding: 10px; font-weight: 600; width: 40%;">Country:</td>
                <td style="font-size: 14px; color: #1E3A8A; padding: 10px; font-weight: 500;">${country}</td>
              </tr>
              <tr>
                <td style="font-size: 14px; color: #4B5563; padding: 10px; font-weight: 600; width: 40%;">Total Amount Paid:</td>
                <td style="font-size: 14px; color: #1E3A8A; padding: 10px; font-weight: 500;">₹${totalFee.toLocaleString()}</td>
              </tr>
            </table>
            <!-- CTA Button -->
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 30px;">
              <tr>
                <td style="text-align: center;">
                  <a href="${driveFolderLink}" class="button" style="display: inline-block; padding: 12px 24px; background-color: #FBBF24; color: #1E3A8A; text-decoration: none; font-size: 16px; font-weight: 600; border-radius: 6px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">View Your Documents</a>
                </td>
              </tr>
            </table>
            <p style="font-size: 16px; color: #4B5563; line-height: 1.6; margin: 0 0 20px;">
              A detailed PDF of your application is attached to this email. For any questions, please reach out to our support team at <a href="mailto:support@urbantravel.com" style="color: #FBBF24; text-decoration: none; font-weight: 500;">support@urbantravel.com</a> or call us at <a href="tel:+1234567890" style="color: #FBBF24; text-decoration: none; font-weight: 500;">+1 (234) 567-890</a>.
            </p>
            <p style="font-size: 16px; color: #4B5563; line-height: 1.6; margin: 0;">
              Warm regards,<br>
              <strong style="color: #1E3A8A;">UrbanTravel Visa Team</strong>
            </p>
          </td>
        </tr>
        <!-- Footer -->
        <tr>
          <td style="padding: 20px; text-align: center; background: linear-gradient(135deg, #1E3A8A, #3B82F6); border-bottom-left-radius: 12px; border-bottom-right-radius: 12px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
              <tr>
                <td style="text-align: center; padding-bottom: 15px;">
                  <a href="https://facebook.com/urbantravel" style="margin: 0 8px;">
                    <img src="https://img.icons8.com/color/24/facebook-new.png" alt="Facebook" style="width: 24px; height: 24px;">
                  </a>
                  <a href="https://twitter.com/urbantravel" style="margin: 0 8px;">
                    <img src="https://img.icons8.com/color/24/twitter--v1.png" alt="Twitter" style="width: 24px; height: 24px;">
                  </a>
                  <a href="https://instagram.com/urbantravel" style="margin: 0 8px;">
                    <img src="https://img.icons8.com/color/24/instagram-new.png" alt="Instagram" style="width: 24px; height: 24px;">
                  </a>
                </td>
              </tr>
              <tr>
                <td>
                  <p style="font-size: 12px; color: #ffffff; margin: 0; line-height: 1.5;">
                    UrbanTravel Visa Services © ${new Date().getFullYear()} | 
                    <a href="https://www.urbanetravels.com" style="color: #FBBF24; text-decoration: none;">www.urbanetravels.com</a>
                  </p>
                  <p style="font-size: 12px; color: #ffffff; margin: 5px 0 0;">
                    <a href="https://www.urbanetravels.com/privacy" style="color: #FBBF24; text-decoration: none;">Privacy Policy</a> | 
                    <a href="https://www.urbanetravels.com/terms" style="color: #FBBF24; text-decoration: none;">Terms of Service</a>
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
    `;
  };
  
  module.exports = { generateEmailTemplate };