const axios = require('axios');

async function getAirlines() {
    const requestXml = `
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
        xmlns:com="http://www.travelport.com/schema/common_v49_0">
        <soapenv:Header/>
        <soapenv:Body>
            <com:ReferenceDataRetrieveReq TypeCode="AirAndRailSupplierType">
                <com:BillingPointOfSaleInfo OriginApplication="UAPI"/>
            </com:ReferenceDataRetrieveReq>
        </soapenv:Body>
    </soapenv:Envelope>
    `;

    try {
        const response = await axios.post('https://apac.universal-api.pp.travelport.com/B2BGateway/connect/uAPI/', requestXml, {
            auth: {
                username: 'Universal API/uAPI5569173161-adb2b512',  // Replace with your Travelport API username
                password: 'sH$8S{5mb2',  // Replace with your Travelport API password
            },
            headers: {
                'Content-Type': 'text/xml',
                Accept: 'text/xml',
            },
        });

        console.log('Airline Data:', response.data);
        // Process response to extract and display airline info here
    } catch (error) {
        console.error('Error fetching airline data:', error);
    }
}


module.exports = { getAirlines };


