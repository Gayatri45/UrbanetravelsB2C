const PDFDocument = require('pdfkit');
const path = require('path');
const { agentsequelize, HotelsBookings, Bookings, Agents } = require('../../models/index');

const generateBookingPDF = async (req, res) => {
  await agentsequelize.transaction(async (t) => {
    try {
      const bookingDetails = req.body;
      const agentId = req.agent?.id;

      // Validate authentication
      if (!agentId) {
        console.error('Authentication failed: No agentId in req.agent');
        return res.status(401).json({ error: 'User not authenticated' });
      }

      // Validate bookingDetails
      if (!bookingDetails || !bookingDetails.reference || !bookingDetails.holder || !bookingDetails.hotel || !bookingDetails.rooms || !bookingDetails.paxes) {
        console.error('Incomplete booking details:', bookingDetails);
        return res.status(400).json({ error: 'Incomplete booking details' });
      }

      // Fetch agent
      const agent = await Agents.findByPk(agentId, {
        attributes: ['agentUniqueKey'],
        transaction: t,
        logging: false,
      });
      if (!agent) {
        console.log(`Agent ${agentId} not found`);
        return res.status(404).json({ error: 'Agent not found' });
      }

      // Validate booking in HotelsBookings
      const booking = await HotelsBookings.findOne({
        where: { booking_id: bookingDetails.reference, client_reference: agent.agentUniqueKey },
        attributes: ['booking_id', 'client_reference', 'total_net', 'reconfirmation_number'],
        transaction: t,
        logging: false,
      });

      if (!booking) {
        console.log(`Booking ${bookingDetails.reference} not found for agentUniqueKey ${agent.agentUniqueKey}`);
        return res.status(404).json({ error: `Booking ${bookingDetails.reference} not found or not authorized` });
      }

      // Validate booking in Bookings table
      const bookingRecord = await Bookings.findOne({
        where: { booking_id: bookingDetails.reference, reference_table: 'hotels_bookings' },
        attributes: ['booking_id', 'amount'],
        transaction: t,
        logging: false,
      });

      if (!bookingRecord) {
        console.log(`Booking ${bookingDetails.reference} not found in Bookings table`);
        return res.status(404).json({ error: `Booking ${bookingDetails.reference} not found in Bookings table` });
      }

      // Validate amount consistency
      if (Math.abs(parseFloat(bookingDetails.totalNet || 0) - parseFloat(bookingRecord.amount || 0)) > 0.01) {
        console.warn(`Amount mismatch for booking ${bookingDetails.reference}: HotelsBookings=${bookingDetails.totalNet}, Bookings=${bookingRecord.amount}`);
        return res.status(400).json({ error: 'Amount mismatch between booking details and database' });
      }

      // Create a new PDF document with 50pt margins
      const doc = new PDFDocument({
        margin: 50,
        size: 'A4',
        info: { Title: `Booking Confirmation ${bookingDetails.reference}` }
      });

      // Set response headers for PDF download
      const fileName = `Booking_Confirmation_${bookingDetails.reference}.pdf`;
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);

      // Pipe the PDF to the response
      doc.pipe(res);

      // Register fonts
      doc.registerFont('Helvetica', 'Helvetica');
      doc.registerFont('Helvetica-Bold', 'Helvetica-Bold');

      // Helper function to format dates
      const formatDate = (dateString) => {
        if (!dateString || dateString === 'N/A') return 'N/A';
        try {
          const date = new Date(dateString);
          return date && !isNaN(date) ? date.toLocaleDateString('en-GB') : 'Invalid Date';
        } catch {
          return 'Invalid Date';
        }
      };

      // Helper function to sanitize text
      const sanitizeText = (text) => {
        if (text == null) return 'N/A';
        return String(text).replace(/[^a-zA-Z0-9\s.,@/-]/g, '').trim();
      };

      // Helper function to add a section header
      const addSectionHeader = (text, y) => {
        doc.font('Helvetica-Bold').fontSize(14).fillColor('#1E3A8A').text(text, 50, y);
        doc.lineWidth(1).strokeColor('#D1D5DB').moveTo(50, y + 20).lineTo(250, y + 20).stroke();
        return y + 30;
      };

      // Helper function to add a labeled field
      const addField = (label, value, y, options = {}) => {
        const { indent = 0, bold = false } = options;
        doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(10).fillColor('#4B5563');
        doc.text(`${label}: ${sanitizeText(value)}`, 50 + indent, y, { width: 450 });
        return y + 15;
      };

      // Helper function to check for page breaks
      const checkPageBreak = (y, height) => {
        const bottomMargin = 50;
        if (y + height > doc.page.height - bottomMargin) {
          doc.addPage();
          return doc.page.margins.top;
        }
        return y;
      };

      // Header
      doc.font('Helvetica-Bold').fontSize(24).fillColor('#1E3A8A').text('Urbane Travels Booking Confirmation', 50, 50, { align: 'center' });
      doc.font('Helvetica').fontSize(10).fillColor('#4B5563').text(`Generated on: ${new Date().toLocaleString()}`, 50, 80, { align: 'center' });
      doc.lineWidth(1).strokeColor('#D1D5DB').moveTo(50, 100).lineTo(550, 100).stroke();

      // Hotel Image (Placeholder)
      let currentY = 120;
      const hotelImage = bookingDetails?.hotel?.images?.[0]?.path;
      if (hotelImage) {
        try {
          doc.image(hotelImage, { fit: [100, 100], x: 400, y: currentY });
          doc.font('Helvetica-Bold').fontSize(10).fillColor('#4B5563').text('Hotel Image', 400, currentY + 110, { align: 'center' });
          currentY += 130;
        } catch (imageError) {
          console.error('Error embedding hotel image:', imageError);
          doc.font('Helvetica').fontSize(10).fillColor('#4B5563').text('Hotel Image: Error loading image', 400, currentY, { align: 'center' });
          currentY += 20;
        }
      } else {
        doc.font('Helvetica').fontSize(10).fillColor('#4B5563').text('Hotel Image: Not provided', 400, currentY, { align: 'center' });
        currentY += 20;
      }

      // Summary Section
      currentY = checkPageBreak(currentY, 60);
      doc.font('Helvetica-Bold').fontSize(16).fillColor('#1E3A8A').text('Booking Summary', 50, currentY);
      doc.font('Helvetica').fontSize(12).fillColor('#4B5563').text(
        `This document confirms the hotel booking for ${sanitizeText(bookingDetails.holder.name || 'Guest')} ${sanitizeText(bookingDetails.holder.surname || '')}. Please review all details and retain for your records.`,
        50,
        currentY + 20,
        { width: 300 }
      );
      currentY += 60;

      // Booking Details
      currentY = checkPageBreak(currentY, 90);
      currentY = addSectionHeader('Booking Details', currentY);
      currentY = addField('Reference', bookingDetails.reference, currentY);
      currentY = addField('Reconfirmation Number', booking.reconfirmation_number || 'N/A', currentY);
      currentY = addField('Status', bookingDetails.status || 'N/A', currentY);
      currentY = addField('Creation Date', formatDate(bookingDetails.creationDate), currentY);
      currentY = addField('Client Reference', bookingDetails.clientReference || 'N/A', currentY);
      currentY = addField('Creation User', bookingDetails.creationUser || 'N/A', currentY);
      currentY += 10;

      // Guest Information
      currentY = checkPageBreak(currentY, 90);
      currentY = addSectionHeader('Guest Information', currentY);
      currentY = addField('Primary Guest', `${bookingDetails.holder.name || 'N/A'} ${bookingDetails.holder.surname || ''}`, currentY);
      currentY = addField('Email', bookingDetails.holder.email || 'N/A', currentY);
      currentY = addField('Phone', bookingDetails.holder.phone || 'N/A', currentY);
      currentY = addField('Payment Method', bookingDetails.paymentOption === 'pay-now' ? 'Credit/Debit Card' : 'Pay at Hotel', currentY);
      currentY = addField('Payment Status', bookingDetails.paymentOption === 'pay-now' ? 'Paid' : 'Pending', currentY);
      currentY = addField('Stay Period', `${formatDate(bookingDetails.hotel.checkIn)} to ${formatDate(bookingDetails.hotel.checkOut)}`, currentY);
      currentY += 10;

      // Guest List
      currentY = checkPageBreak(currentY, 60);
      currentY = addSectionHeader('Guest List', currentY);
      if (Array.isArray(bookingDetails.paxes) && bookingDetails.paxes.length) {
        bookingDetails.paxes.forEach((pax, index) => {
          if (!pax || typeof pax !== 'object') {
            currentY = addField(`Guest ${index + 1}`, 'Invalid Guest', currentY);
            return;
          }
          const roomName = pax.roomId && bookingDetails.rooms[pax.roomId - 1]?.name
            ? sanitizeText(bookingDetails.rooms[pax.roomId - 1].name).substring(0, 20)
            : `Room ${pax.roomId || 'N/A'}`;
          const guestType = pax.type === 'AD' ? 'Adult' : pax.type === 'CH' ? 'Child' : 'Infant';
          currentY = checkPageBreak(currentY, 60);
          currentY = addField(`Guest ${index + 1}`, `${guestType} - ${sanitizeText(pax.name) || 'N/A'}`, currentY, { bold: true });
          currentY = addField('Age', pax.age ? String(pax.age) : 'N/A', currentY, { indent: 20 });
          currentY = addField('Room', roomName, currentY, { indent: 20 });
          currentY += 5;
        });
      } else {
        currentY = addField('Guests', 'No guests available', currentY);
      }
      currentY += 10;

      // Hotel Information
      currentY = checkPageBreak(currentY, 90);
      currentY = addSectionHeader('Hotel Information', currentY);
      currentY = addField('Hotel Name', bookingDetails.hotel.name || 'N/A', currentY);
      currentY = addField('Address', `${bookingDetails.hotel.address || 'N/A'}, ${bookingDetails.hotel.city || 'N/A'}, ${bookingDetails.hotel.postalCode || 'N/A'} ${bookingDetails.hotel.countryCode || 'N/A'}`, currentY);
      currentY = addField('Check-in', formatDate(bookingDetails.hotel.checkIn), currentY);
      currentY = addField('Check-out', formatDate(bookingDetails.hotel.checkOut), currentY);
      currentY = addField('Category', bookingDetails.hotel.categoryName || 'N/A', currentY);
      currentY = addField('Destination', `${bookingDetails.hotel.destinationName || 'N/A'} (${bookingDetails.hotel.destinationCode || 'N/A'})`, currentY);
      currentY = addField('Zone', `${bookingDetails.hotel.zoneName || 'N/A'} (${bookingDetails.hotel.zoneCode || 'N/A'})`, currentY);
      currentY = addField('Location', `Lat ${bookingDetails.hotel.latitude || 'N/A'}, Lon ${bookingDetails.hotel.longitude || 'N/A'}`, currentY);
      currentY += 10;

      // Room Details
      currentY = checkPageBreak(currentY, 90);
      currentY = addSectionHeader('Room Details', currentY);
      if (Array.isArray(bookingDetails.rooms) && bookingDetails.rooms.length) {
        bookingDetails.rooms.forEach((room, index) => {
          currentY = checkPageBreak(currentY, 90);
          currentY = addField(`Room ${index + 1}`, sanitizeText(room.name) || 'Unnamed Room', currentY, { bold: true });
          currentY = addField('Board', sanitizeText(room.boardName) || 'N/A', currentY, { indent: 20 });
          currentY = addField('Guests', `${room.adults || 0} Adult${room.adults !== 1 ? 's' : ''}${room.children > 0 ? `, ${room.children} Child${room.children !== 1 ? 'ren' : ''}` : ''}`, currentY, { indent: 20 });
          currentY = addField('Price', `${bookingDetails.currency === 'INR' ? '₹' : sanitizeText(bookingDetails.currency) || ''} ${parseFloat(room.net || 0).toLocaleString()}`, currentY, { indent: 20 });
          if (Array.isArray(room.cancellationPolicies) && room.cancellationPolicies.length) {
            const policyText = room.cancellationPolicies
              .map(policy => 
                policy && policy.from && policy.amount
                  ? `${bookingDetails.currency === 'INR' ? '₹' : sanitizeText(bookingDetails.currency) || ''} ${parseFloat(policy.amount).toLocaleString()} after ${formatDate(policy.from)}`
                  : 'N/A'
              )
              .join('; ');
            currentY = addField('Cancellation Policy', policyText, currentY, { indent: 20 });
          }
          currentY += 10;
        });
      } else {
        currentY = addField('Rooms', 'No rooms available', currentY);
      }
      currentY += 10;

      // Supplier Information
      currentY = checkPageBreak(currentY, 60);
      currentY = addSectionHeader('Supplier Information', currentY);
      currentY = addField('Name', bookingDetails.hotel.supplier?.name || 'N/A', currentY);
      currentY = addField('VAT Number', bookingDetails.hotel.supplier?.vatNumber || 'N/A', currentY);
      currentY += 10;

      // Invoice Company
      currentY = checkPageBreak(currentY, 60);
      currentY = addSectionHeader('Invoice Company', currentY);
      currentY = addField('Company', bookingDetails.invoiceCompany?.company || 'N/A', currentY);
      currentY = addField('Code', bookingDetails.invoiceCompany?.code || 'N/A', currentY);
      currentY = addField('Registration Number', bookingDetails.invoiceCompany?.registrationNumber || 'N/A', currentY);
      currentY += 10;

      // Policies
      currentY = checkPageBreak(currentY, 60);
      currentY = addSectionHeader('Policies', currentY);
      currentY = addField('Cancellation Allowed', bookingDetails.modificationPolicies?.cancellation ? 'Yes' : 'No', currentY);
      currentY = addField('Modification Allowed', bookingDetails.modificationPolicies?.modification ? 'Yes' : 'No', currentY);
      currentY += 10;

      // Remarks
      if (bookingDetails.remark) {
        currentY = checkPageBreak(currentY, 60);
        currentY = addSectionHeader('Remarks', currentY);
        currentY = addField('Remark', bookingDetails.remark, currentY);
        currentY += 10;
      }

      // Price Summary
      currentY = checkPageBreak(currentY, 90);
      currentY = addSectionHeader('Price Summary', currentY);
      currentY = addField('Base Price', `${bookingDetails.currency === 'INR' ? '₹' : sanitizeText(bookingDetails.currency) || ''} ${parseFloat((bookingDetails.totalNet || 0) * 0.9).toLocaleString()}`, currentY);
      currentY = addField('Taxes & Fees (10%)', `${bookingDetails.currency === 'INR' ? '₹' : sanitizeText(bookingDetails.currency) || ''} ${parseFloat((bookingDetails.totalNet || 0) * 0.1).toLocaleString()}`, currentY);
      currentY = addField('Total Amount', `${bookingDetails.currency === 'INR' ? '₹' : sanitizeText(bookingDetails.currency) || ''} ${parseFloat(bookingDetails.totalNet || 0).toLocaleString()}`, currentY, { bold: true });
      currentY += 10;

      // Footer
      doc.font('Helvetica').fontSize(8).fillColor('#4B5563')
        .text('Urbane Travels', 50, doc.page.height - 50, { align: 'left' })
        .text(`Page ${doc.bufferedPageRange().start + 1}`, 0, doc.page.height - 50, { align: 'right' });

      // Finalize the PDF
      doc.end();

      console.log(`PDF generated for booking ${bookingDetails.reference}`);
    } catch (error) {
      console.error('Error generating PDF:', {
        message: error.message,
        stack: error.stack,
        bookingReference: bookingDetails?.reference,
      });
      throw error;
    }
  }).catch((error) => {
    res.status(500).json({ error: 'Failed to generate PDF' });
  });
};

module.exports = { generateBookingPDF };