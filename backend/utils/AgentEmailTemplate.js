const generateRegistrationEmailTemplate = ({ contactPersonName, orgName }) => {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Registration Confirmation - Urbane Travels</title>
      <style>
        body { margin: 0; padding: 0; font-family: Verdana, Arial, sans-serif; background-color: #FFF7ED; line-height: 1.6; }
        .container { max-width: 600px; margin: 30px auto; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
        .header { padding: 20px; text-align: center; background: linear-gradient(135deg, #F97316, #F59E0B); border-top-left-radius: 12px; border-top-right-radius: 12px; }
        .header img { max-width: 160px; height: auto; display: block; margin: 0 auto; }
        .content { padding: 40px 30px; }
        .content h1 { font-size: 26px; color: #F97316; margin: 0 0 20px; text-align: center; font-weight: 600; }
        .content p { font-size: 16px; color: #4B5563; line-height: 1.6; margin: 0 0 20px; }
        .highlight { color: #F97316; font-weight: bold; }
        .status-box { background-color: #FFF7ED; padding: 15px; border-radius: 8px; margin: 20px 0; text-align: center; }
        .status-box .label { font-size: 14px; color: #F97316; font-weight: 600; margin-bottom: 5px; }
        .status-box .value { font-size: 16px; color: #4B5563; font-weight: 500; }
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
          <h1>Registration Confirmation</h1>
          <p>Dear ${contactPersonName},</p>
          <p>Congratulations! Your agency, <span class="highlight">${orgName}</span>, has successfully registered with Urbane Travels. You're one step closer to becoming part of our esteemed family!</p>
          <div class="status-box">
            <div class="label">Status</div>
            <div class="value">Pending Review</div>
          </div>
          <p>We are currently reviewing your documents. Once verified, we'll provide your login credentials to access our agent portal.</p>
          <p style="text-align: center;">
            <a href="https://urbanetravels.com" class="button">Visit Urbane Travels</a>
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

const generateApprovalEmailTemplate = ({ contactPersonName, orgName, username, password }) => {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Agent Approval - Urbane Travels</title>
      <style>
        body { margin: 0; padding: 0; font-family: Verdana, Arial, sans-serif; background-color: #FFF7ED; line-height: 1.6; }
        .container { max-width: 600px; margin: 30px auto; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
        .header { padding: 20px; text-align: center; background: linear-gradient(135deg, #F97316, #F59E0B); border-top-left-radius: 12px; border-top-right-radius: 12px; }
        .header img { max-width: 160px; height: auto; display: block; margin: 0 auto; }
        .content { padding: 40px 30px; }
        .content h1 { font-size: 26px; color: #F97316; margin: 0 0 20px; text-align: center; font-weight: 600; }
        .content p { font-size: 16px; color: #4B5563; line-height: 1.6; margin: 0 0 20px; }
        .highlight { color: #F97316; font-weight: bold; }
        .status-box { background-color: #FFF7ED; padding: 15px; border-radius: 8px; margin: 20px 0; text-align: center; }
        .status-box .label { font-size: 14px; color: #F97316; font-weight: 600; margin-bottom: 5px; }
        .status-box .value { font-size: 16px; color: #10B981; font-weight: 600; }
        .credential-box { background-color: #FFF7ED; padding: 15px; border-radius: 8px; margin: 20px 0; }
        .credential-box .label { font-size: 14px; color: #F97316; font-weight: 600; margin-bottom: 5px; }
        .credential-box .value { font-size: 16px; color: #4B5563; font-weight: 500; }
        .button { display: inline-block; padding: 12px 24px; background-color: #10B981; color: #ffffff; text-decoration: none; border-radius: 6px; font-size: 16px; font-weight: 500; text-align: center; margin: 30px auto; }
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
          <h1>Agent Approval</h1>
          <p>Dear ${contactPersonName},</p>
          <p>Congratulations! Your agency, <span class="highlight">${orgName}</span>, has been <span style="color: #10B981; font-weight: bold;">approved</span> by Urbane Travels.</p>
          <div class="status-box">
            <div class="label">Status</div>
            <div class="value">Approved</div>
          </div>
          <div class="credential-box">
            <div class="label">Username</div>
            <div class="value">${username}</div>
          </div>
          <div class="credential-box">
            <div class="label">Password</div>
            <div class="value">${password}</div>
          </div>
          <p>You can now access our agent portal using the credentials above. Please change your password after your first login for security.</p>
          <p style="text-align: center;">
            <a href="https://urbanetravels.com/login" class="button">Login to Portal</a>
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

const generateRejectionEmailTemplate = ({ contactPersonName, orgName, rejectionReason }) => {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Agent Registration Rejected - Urbane Travels</title>
      <style>
        body { margin: 0; padding: 0; font-family: Verdana, Arial, sans-serif; background-color: #FFF7ED; line-height: 1.6; }
        .container { max-width: 600px; margin: 30px auto; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
        .header { padding: 20px; text-align: center; background: linear-gradient(135deg, #F97316, #F59E0B); border-top-left-radius: 12px; border-top-right-radius: 12px; }
        .header img { max-width: 160px; height: auto; display: block; margin: 0 auto; }
        .content { padding: 40px 30px; }
        .content h1 { font-size: 26px; color: #F97316; margin: 0 0 20px; text-align: center; font-weight: 600; }
        .content p { font-size: 16px; color: #4B5563; line-height: 1.6; margin: 0 0 20px; }
        .highlight { color: #F97316; font-weight: bold; }
        .status-box { background-color: #FFF7ED; padding: 15px; border-radius: 8px; margin: 20px 0; text-align: center; }
        .status-box .label { font-size: 14px; color: #F97316; font-weight: 600; margin-bottom: 5px; }
        .status-box .value { font-size: 16px; color: #DC2626; font-weight: 600; }
        .reason-box { background-color: #FFF7ED; padding: 15px; border-radius: 8px; margin: 20px 0; }
        .reason-box .label { font-size: 14px; color: #F97316; font-weight: 600; margin-bottom: 5px; }
        .reason-box .value { font-size: 16px; color: #4B5563; font-weight: 500; }
        .button { display: inline-block; padding: 12px 24px; background-color: #DC2626; color: #ffffff; text-decoration: none; border-radius: 6px; font-size: 16px; font-weight: 500; text-align: center; margin: 30px auto; }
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
          <h1>Registration Update</h1>
          <p>Dear ${contactPersonName},</p>
          <p>We regret to inform you that your agency, <span class="highlight">${orgName}</span>, has been <span style="color: #DC2626; font-weight: bold;">rejected</span> at this time.</p>
          <div class="status-box">
            <div class="label">Status</div>
            <div class="value">Rejected</div>
          </div>
          <div class="reason-box">
            <div class="label">Reason for Rejection</div>
            <div class="value">${rejectionReason}</div>
          </div>
          <p>Please address the above issues and feel free to reapply or contact our support team for further assistance.</p>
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

module.exports = {
  generateRegistrationEmailTemplate,
  generateApprovalEmailTemplate,
  generateRejectionEmailTemplate,
};