function generatePassengerXML(adults = 1, children = 0, infants = 0) {
  let travelerXML = '';
  const adultCount = parseInt(adults) || 1;
  const childCount = parseInt(children) || 0;
  const infantCount = parseInt(infants) || 0;

  // Adults
  for (let i = 0; i < adultCount; i++) {
    travelerXML += `
      <com:BookingTraveler Key="ADT${i + 1}" TravelerType="ADT" Age="30">
        <com:BookingTravelerName Prefix="MR" First="John${i + 1}" Last="Doe" />
        ${i === 0 ? `
          <com:DeliveryInfo>
        <com:Address>
          <com:AddressLine>123 Main St</com:AddressLine>
          <com:City>Delhi</com:City>
          <com:Country>IN</com:Country>
        </com:Address>
        <com:DeliveryInfo>` : ''}
        <com:PhoneNumber Type="Mobile" Location="DEL" CountryCode="91" AreaCode="11" Number="9876543210"/>
        <com:Email EmailID="john.doe${i + 1}@example.com"/>
      </com:BookingTraveler>`;
  }

  // Infants
  for (let i = 0; i < infantCount; i++) {
    travelerXML += `
      <com:BookingTraveler Key="INF${i + 1}" TravelerType="INF" Age="1" DOB="2024-02-05">
        <com:BookingTravelerName Prefix="MSTR" First="Baby${i + 1}" Last="Doe"/>
        <com:NameRemark>
          <com:RemarkData>DOB05FEB24</com:RemarkData>
        </com:NameRemark>
      </com:BookingTraveler>`;
  }

  // Children
  for (let i = 0; i < childCount; i++) {
    travelerXML += `
      <com:BookingTraveler Key="CNN${i + 1}" TravelerType="CNN" Age="10" DOB="2014-08-06">
        <com:BookingTravelerName Prefix="MSTR" First="Child${i + 1}" Last="Doe"/>
        <com:NameRemark>
          <com:RemarkData>DOB06AUG14</com:RemarkData>
        </com:NameRemark>
      </com:BookingTraveler>`;
  }

  return travelerXML;
}


module.exports = { generatePassengerXML };



// function generatePassengerXML(adults = 1, children = 0, infants = 0) {
//   let passengerXML = '';
//   let passengerIndex = 1;

//   // Adults
//   for (let i = 0; i < adults; i++) {
//     passengerXML += `<air:BookingTraveler Code="ADT" BookingTravelerRef="P${passengerIndex++}"/>\n`;
//   }

//   // Children
//   for (let i = 0; i < children; i++) {
//     passengerXML += `<air:BookingTraveler Code="CNN" BookingTravelerRef="P${passengerIndex++}"/>\n`;
//   }

//   // Infants
//   for (let i = 0; i < infants; i++) {
//     passengerXML += `<air:BookingTraveler Code="INF" BookingTravelerRef="P${passengerIndex++}"/>\n`;
//   }

//   return passengerXML;
// }