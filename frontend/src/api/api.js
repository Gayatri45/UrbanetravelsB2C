import axios from 'axios';

// const API_URL = 'http://198.38.87.119:6889/api'; 
// const API_URL = 'http://192.168.1.64:1126/api'; 
// const API_URL = 'http://192.168.1.70:2511/api';
// export const API_URL = import.meta.env.VITE_API_BASE_URL/api;
export const API_URL = `${import.meta.env.VITE_API_BASE_URL}/api`;

// export const searchFlights = async (searchParams) => {
//   try {
//     const response = await axios.post(`${API_URL}/search-flights`, searchParams,
//       {
//         headers: { 'Content-Type': 'application/json' },
//       },
//     );
//     return response;
//   } catch (error) {
//     console.error(
//       'API error in searchFlights:',
//       error.response?.data || error.message,
//     );
//     throw error;
//   }
// };

// export const flightsPricing = async (flights) => {
//   try {
//     const response = await axios.post(`${API_URL}/price-flight`, flights,
//       {
//         headers: { 'Content-Type': 'application/json' },
//       },
//     );
//     return response;
//   } catch (error) {
//     console.error(
//       'API error in searchFlights:',
//       error.response?.data || error.message,
//     );
//     throw error;
//   }
// };

// export const createReservation = async (requestData) => {

//   try {
//     const response = await axios.post(`${API_URL}/create-reservation`, requestData,
//       {
//         headers: { 'Content-Type': 'application/json' },
//       },
//     );
//     return response;
//   } catch (error) {
//     console.error(
//       'API error in searchFlights:',
//       error.response?.data || error.message,
//     );
//     throw error;
//   }
// };

// export const retriveRecord = async (searchParams) => {
//   try {
//     const response = await axios.post(`${API_URL}/retrive-recordReq`, searchParams,
//       {
//         headers: { 'Content-Type': 'application/json' },
//       },
//     );
//     return response;
//   } catch (error) {
//     console.error(
//       'API error in searchFlights:',
//       error.response?.data || error.message,
//     );
//     throw error;
//   }
// };

// export const SeatMapping = async (requestData) => {
//   try {
//     const response = await axios.post(`${API_URL}/seat-map`, requestData,
//       {
//         headers: { 'Content-Type': 'application/json' },
//       },
//     );
//     return response;
//   } catch (error) {
//     console.error(
//       'API error in searchFlights:',
//       error.response?.data || error.message,
//     );
//     throw error;
//   }
// };

// export const merchandisingOfferReq = async (requestData) => {
//   try {
//     const response = await axios.post(`${API_URL}/merchandising-offer`, requestData,
//       {
//         headers: { 'Content-Type': 'application/json' },
//       },
//     );
//     return response;
//   } catch (error) {
//     console.error(
//       'API error in searchFlights:',
//       error.response?.data || error.message,
//     );
//     throw error;
//   }
// };

// export const merchandisingFullFillmentReq = async (requestData) => {
//   try {
//     const response = await axios.post(`${API_URL}/merchandising-fullfillment`, requestData,
//       {
//         headers: { 'Content-Type': 'application/json' },
//       },
//     );
//     return response;
//   } catch (error) {
//     console.error(
//       'API error in searchFlights:',
//       error.response?.data || error.message,
//     );
//     throw error;
//   }
// };

// export const AirTicketingReq = async (requestData) => {
//   try {
//     const response = await axios.post(`${API_URL}/air-ticketing`, requestData,
//       {
//         headers: { 'Content-Type': 'application/json' },
//       },
//     );
//     return response;
//   } catch (error) {
//     console.error(
//       'API error in searchFlights:',
//       error.response?.data || error.message,
//     );
//     throw error;
//   }
// };

// export const EmdIssuanceReq = async (requestData) => {
//   try {
//     const response = await axios.post(`${API_URL}/emd-issuance`, requestData,
//       {
//         headers: { 'Content-Type': 'application/json' },
//       },
//     );
//     return response;
//   } catch (error) {
//     console.error(
//       'API error in searchFlights:',
//       error.response?.data || error.message,
//     );
//     throw error;
//   }
// };

// export const AirCancelTicketingReq = async (requestData) => {
//   try {
//     const response = await axios.post(`${API_URL}/cancel-ticket`, requestData,
//       {
//         headers: { 'Content-Type': 'application/json' },
//       },
//     );
//     return response;
//   } catch (error) {
//     console.error(
//       'API error in searchFlights:',
//       error.response?.data || error.message,
//     );
//     throw error;
//   }
// };

// export const AirChangeTicketingReq = async (requestData) => {
//   try {
//     const response = await axios.post(`${API_URL}/change-ticket`, requestData,
//       {
//         headers: { 'Content-Type': 'application/json' },
//       },
//     );
//     return response;
//   } catch (error) {
//     console.error(
//       'API error in searchFlights:',
//       error.response?.data || error.message,
//     );
//     throw error;
//   }
// };


// const API_URL = 'http://192.168.1.87:2511/api'; 

export const airportsCodeByCity = async (cityName) => {
  try {
    const response = await axios.get(
      `${API_URL}/airports-by-city?city=${encodeURIComponent(cityName)}`
    );
    return response.data;
  } catch (error) {
    console.error(
      'API error in airportsCodeByCity:',
      error.response?.data || error.message
    );
    throw error;
  }
};

export const airportsCityCodeByCity = async (cityName) => {
  try {
    const response = await axios.get(
      `${API_URL}/city-airports?city=${encodeURIComponent(cityName)}`
    );
    return response.data;
  } catch (error) {
    console.error(
      'API error in airportsCodeByCity:',
      error.response?.data || error.message
    );
    throw error;
  }
};

export const equipments = async () => {
  try {
    const response = await axios.post(`${API_URL}/equipment`,
      {
        headers: { 'Content-Type': 'application/json' },
      },
    );
    return response;
  } catch (error) {
    console.error(
      'API error in searchFlights:',
      error.response?.data || error.message,
    );
    throw error;
  }
};

export const getEquipments = async (equipment) => {
  try {
    const response = await axios.get(`${API_URL}/getEquipment?equipment=${equipment}`
    );
    return response.data;
  } catch (error) {
    console.error(
      'API error in searchFlights:',
      error.response?.data || error.message,
    );
    throw error;
  }
};

export const getCountries = async (equipment) => {
  try {
    const response = await axios.get(`${API_URL}/getCountries`
    );
    return response.data;
  } catch (error) {
    console.error(
      'API error in searchFlights:',
      error.response?.data || error.message,
    );
    throw error;
  }
};

export const getCountryNameByCode = async (countryCode) => {
  try {
    const response = await axios.get(
      `${API_URL}/getCountryByCode/code=${countryCode}`  // <-- use path param
    );
    return response.data;
  } catch (error) {
    console.error(
      'API error in getCountryByCode:',
      error.response?.data || error.message,
    );
    throw error;
  }
};

export const searchFlights = async (searchParams) => {
  try {
    const response = await axios.post(`${API_URL}/search-flights`, searchParams,
      {
        headers: { 'Content-Type': 'application/json' },
      },
    );
    return response;
  } catch (error) {
    console.error(
      'API error in searchFlights:',
      error.response?.data || error.message,
    );
    throw error;
  }
};

export const flightsPricing = async (flights) => {
  try {
    const response = await axios.post(`${API_URL}/price-flight`, flights,
      {
        headers: { 'Content-Type': 'application/json' },
      },
    );
    return response;
  } catch (error) {
    console.error(
      'API error in searchFlights:',
      error.response?.data || error.message,
    );
    throw error;
  }
};
//without database
export const createReservations = async (requestData) => {
  try {
    const response = await axios.post(`${API_URL}/create-reservation`, requestData,
      {
        headers: { 'Content-Type': 'application/json' },
      },
    );
    return response;
  } catch (error) {
    console.error(
      'API error in searchFlights:',
      error.response?.data || error.message,
    );
    throw error;
  }
};
//without database
export const retriveRecords = async (searchParams) => {
  try {
    const response = await axios.post(`${API_URL}/retrive-recordReq`, searchParams,
      {
        headers: { 'Content-Type': 'application/json' },
      },
    );
    return response;
  } catch (error) {
    console.error(
      'API error in searchFlights:',
      error.response?.data || error.message,
    );
    throw error;
  }
};

export const saveSearchRequest = async (requestData) => {
  // Fetch agent or corporate staff info
  const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "null");
  const staffInfo = JSON.parse(localStorage.getItem("staffInfo") || "null");

  // Validate requestData
  if (!requestData) {
    console.error("Missing searchParams in sessionStorage:", requestData);
    throw new Error("searchParams is missing in sessionStorage");
  }

  let updatedRequestData = { ...requestData };

  if (agentInfo) {
    if (!agentInfo.agentId || !agentInfo.agentUniqueKey || !agentInfo.orgName) {
      console.error("Missing agent data in localStorage:", agentInfo);
      throw new Error("Agent data is incomplete in localStorage");
    }

    updatedRequestData.agentInfo = {
      agentId: agentInfo.agentId,
      agentUniqueKey: agentInfo.agentUniqueKey,
      orgName: agentInfo.orgName,
    };
  } else if (staffInfo) {
    if (!staffInfo.staffId || !staffInfo.staffUniqueKey || !staffInfo.email) {
      console.error("Missing Corporate Staff data in localStorage:", staffInfo);
      throw new Error("Corporate data is incomplete in localStorage");
    }

    updatedRequestData.staffInfo = {
      staffId: staffInfo.staffId,
      staffUniqueKey: staffInfo.staffUniqueKey,
      email: staffInfo.email,
    };
  } else {
    throw new Error("Neither agentInfo nor cooperateInfo found in localStorage");
  }

  console.log(updatedRequestData)
  try {
    const response = await axios.post(`${API_URL}/saveSearchRequest`, updatedRequestData, {
      headers: { "Content-Type": "application/json" },
    });
    return response;
  } catch (error) {
    console.error("API error in saveRequestLogId:", error.response?.data || error.message);
    throw error;
  }
};

export const createReservation = async (requestData) => {
  // Fetch stored data
  const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "null");
  const staffInfo = JSON.parse(localStorage.getItem("staffInfo") || "null");
  const flights = JSON.parse(sessionStorage.getItem("flightSearchData") || "null");
  const searchParams = flights?.searchParams;

  // Validate requester identity
  if (!agentInfo && !staffInfo) {
    throw new Error("Missing agentInfo or staffInfo in localStorage");
  }

  if (agentInfo) {
    if (!agentInfo.agentId || !agentInfo.agentUniqueKey || !agentInfo.orgName) {
      console.error("Missing agent data in localStorage:", agentInfo);
      throw new Error("Agent data is incomplete in localStorage");
    }
  }

  if (staffInfo) {
    if (!staffInfo.staffId || !staffInfo.staffUniqueKey || !staffInfo.email) {
      console.error("Missing Corporate Staff data in localStorage:", staffInfo);
      throw new Error("Corporate data is incomplete in localStorage");
    }
  }

  // Validate searchParams
  if (!searchParams) {
    console.error("Missing searchParams in sessionStorage:", flights);
    throw new Error("searchParams is missing in sessionStorage");
  }

  // Build request payload
  const updatedRequestData = {
    ...requestData,
    ...(agentInfo
      ? {
          agentInfo: {
            agentId: agentInfo.agentId,
            agentUniqueKey: agentInfo.agentUniqueKey,
            orgName: agentInfo.orgName, // keep same naming as backend
          },
        }
      : {
          staffInfo: {
            staffId: staffInfo.staffId,
            staffUniqueKey: staffInfo.staffUniqueKey,
            email: staffInfo.email,
          },
        }),
    searchParams,
  };

  try {
    const response = await axios.post(
      `${API_URL}/create-reservation`,
      updatedRequestData,
      {
        headers: { "Content-Type": "application/json" },
      }
    );
    return response;
  } catch (error) {
    console.error(
      "❌ API error in createReservation:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const saveCreateReservation = async (requestData) => {
  // Fetch stored data
  const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "null");
  const staffInfo = JSON.parse(localStorage.getItem("staffInfo") || "null");

  // Validate requester identity
  if (!agentInfo && !staffInfo) {
    throw new Error("Missing agentInfo or corporateInfo in localStorage");
  }

  if (agentInfo) {
    if (!agentInfo.agentId || !agentInfo.agentUniqueKey || !agentInfo.orgName) {
      console.error("❌ Missing agent data in localStorage:", agentInfo);
      throw new Error("Agent data is incomplete in localStorage");
    }
  }

  if (staffInfo) {
    if (!staffInfo.staffId || !staffInfo.staffUniqueKey || !staffInfo.email) {
      console.error("❌ Missing Corporate Staff data in localStorage:", staffInfo);
      throw new Error("Corporate data is incomplete in localStorage");
    }
  }

  // Merge agent/corporate data into requestData
  const updatedRequestData = {
    ...requestData.responseSaveData ? requestData.responseSaveData : requestData,
    IsImportPNR : requestData.IsImportPNR ? requestData?.IsImportPNR : false,   
    searchId : requestData?.searchId,
    ...(agentInfo ? {
      agentInfo: {
        agentId: agentInfo.agentId,
        agentUniqueKey: agentInfo.agentUniqueKey,
        orgName: agentInfo.orgName,
      },
    } : {
      staffInfo: {
        staffId: staffInfo.staffId,
        staffUniqueKey: staffInfo.staffUniqueKey,
        email: staffInfo.email,
      },
    }),
  };

  // Send request
  try {
    const response = await axios.post(
      `${API_URL}/saveCreateReservation`,
      updatedRequestData,
      {
        headers: { "Content-Type": "application/json" },
      }
    );
    return response;
  } catch (error) {
    console.error(
      "❌ API error in saveCreateReservation:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const updateSearchRequest = async (requestData) => {
  // Fetch stored data
  const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "null");
  const staffInfo = JSON.parse(localStorage.getItem("staffInfo") || "null");

  // Validate requester identity
  if (!agentInfo && !staffInfo) {
    throw new Error("Missing agentInfo or staffInfo in localStorage");
  }

  if (agentInfo) {
    if (!agentInfo.agentId || !agentInfo.agentUniqueKey || !agentInfo.orgName) {
      console.error("❌ Missing agent data in localStorage:", agentInfo);
      throw new Error("Agent data is incomplete in localStorage");
    }
  }

  if (staffInfo) {
    if (!staffInfo.staffId || !staffInfo.staffUniqueKey || !staffInfo.email) {
      console.error("❌ Missing Corporate Staff data in localStorage:", staffInfo);
      throw new Error("Corporate data is incomplete in localStorage");
    }
  }

  // Validate search request
  if (!requestData) {
    console.error("❌ Missing searchParams:", requestData);
    throw new Error("searchParams is missing");
  }

  // Merge agent/corporate data into requestData
  const updatedRequestData = {
    ...requestData,
    ...(agentInfo
      ? {
          agentInfo: {
            agentId: agentInfo.agentId,
            agentUniqueKey: agentInfo.agentUniqueKey,
            orgName: agentInfo.orgName,
          },
        }
      : {
          staffInfo: {
            staffId: staffInfo.staffId,
            staffUniqueKey: staffInfo.staffUniqueKey,
            email: staffInfo.email,
          },
        }),
  };

  // Send request
  try {
    const response = await axios.post(
      `${API_URL}/updateSearchRequest`,
      updatedRequestData,
      {
        headers: { "Content-Type": "application/json" },
      }
    );
    return response;
  } catch (error) {
    console.error(
      "❌ API error in updateSearchRequest:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const updateCreateReservation = async (requestData) => {
  // Fetch stored data
  const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "null");
  const staffInfo = JSON.parse(localStorage.getItem("staffInfo") || "null");

  // Validate requester identity
  if (!agentInfo && !staffInfo) {
    throw new Error("Missing agentInfo or staffInfo in localStorage");
  }

  if (agentInfo) {
    if (!agentInfo.agentId || !agentInfo.agentUniqueKey || !agentInfo.orgName) {
      console.error("❌ Missing agent data in localStorage:", agentInfo);
      throw new Error("Agent data is incomplete in localStorage");
    }
  }

  if (staffInfo) {
    if (!staffInfo.staffId || !staffInfo.staffUniqueKey || !staffInfo.email) {
      console.error("❌ Missing Corporate Staff data in localStorage:", staffInfo);
      throw new Error("Corporate data is incomplete in localStorage");
    }
  }

  // Merge agent/corporate data into requestData
  const updatedRequestData = {
    ...requestData,
    ...(agentInfo
      ? {
          agentInfo: {
            agentId: agentInfo.agentId,
            agentUniqueKey: agentInfo.agentUniqueKey,
            orgName: agentInfo.orgName,
          },
        }
      : {
          staffInfo: {
            staffId: staffInfo.staffId,
            staffUniqueKey: staffInfo.staffUniqueKey,
            email: staffInfo.email,
          },
        }),
  };

  // Send request
  try {
    const response = await axios.post(
      `${API_URL}/updateCreateReservation`,
      updatedRequestData,
      {
        headers: { "Content-Type": "application/json" },
      }
    );
    return response;
  } catch (error) {
    console.error(
      "❌ API error in updateCreateReservation:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const saveCorporateSellPrice = async (requestData) => {
  // Fetch stored data
  const agentInfo = JSON.parse(localStorage.getItem("agentInfo") || "null");
  const staffInfo = JSON.parse(localStorage.getItem("staffInfo") || "null");

  console.log("requestData ", requestData)

  // Validate requester identity
  if (!agentInfo && !staffInfo) {
    throw new Error("Missing agentInfo or staffInfo in localStorage");
  }

  if (agentInfo) {
    if (!agentInfo.agentId || !agentInfo.agentUniqueKey || !agentInfo.orgName) {
      console.error("❌ Missing agent data in localStorage:", agentInfo);
      throw new Error("Agent data is incomplete in localStorage");
    }
  }

  if (staffInfo) {
    if (!staffInfo.staffId || !staffInfo.staffUniqueKey || !staffInfo.email) {
      console.error("❌ Missing Corporate Staff data in localStorage:", staffInfo);
      throw new Error("Corporate data is incomplete in localStorage");
    }
  }
  // Send request
  try {
    const response = await axios.post(
      `${API_URL}/saveCorporateSellPrice`,
      requestData,
      {
        headers: { "Content-Type": "application/json" },
      }
    );
    return response;
  } catch (error) {
    console.error(
      "❌ API error in saveCorporateSellPrice:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const getUrbaneGST = async () => {
  try {
    const response = await axios.get(`${API_URL}/corporate/getUrbaneGST`
    );
    return response.data;
  } catch (error) {
    console.error(
      'API error in searchFlights:',
      error.response?.data || error.message,
    );
    throw error;
  }
};

export const retriveRecord = async (searchParams) => {
  // console.log("Original retrieveRecord searchParams:", searchParams);

  // Fetch agent data from localStorage
  // const agentInfo = JSON.parse(localStorage.getItem('agentInfo')) || {};

  // Validate agent data
  // if (!agentInfo.agentId || !agentInfo.agentUniqueKey || !agentInfo.orgName) {
  //   console.error("Missing agent data in localStorage:", agentInfo);
  //   throw new Error("Agent data is incomplete in localStorage. Required: id, agentUniqueKey, orgName");
  // }

  // Validate searchParams
  if (!searchParams.locatorCode || !searchParams.traceId) {
    const missingFields = [];
    if (!searchParams.locatorCode) missingFields.push('locatorCode');
    if (!searchParams.traceId) missingFields.push('traceId');
    console.error("Missing required fields in searchParams:", missingFields);
    throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
  }

  // Merge agent data into searchParams
  const updatedSearchParams = {
    ...searchParams,
    // agentInfo: {
    //   agentId: agentInfo.agentId,
    //   agentUniqueKey: agentInfo.agentUniqueKey,
    //   orgName: agentInfo.orgName,
    // },
  };

  // console.log("Updated retrieveRecord searchParams:", updatedSearchParams);

  try {
    const response = await axios.post(`${API_URL}/retrive-recordReq`, updatedSearchParams, {
      headers: { 'Content-Type': 'application/json' },
    });
    // console.log("Retrieve record response:", response.data);
    return response;
  } catch (error) {
    console.error('API error in retrieveRecord:', error.response?.data || error.message);
    throw error;
  }
};

export const importPNR = async (requestData) => {
  // Validate requestData
  if (!requestData.providerCode) {
    const missingFields = [];
    if (!requestData.providerCode) missingFields.push('providerCode');
    console.error("Missing required fields in searchParams:", missingFields);
    throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
  }
  // console.log("Updated retrieveRecord searchParams:", updatedSearchParams);
  try {
    const response = await axios.post(`${API_URL}/import-pnr`, requestData, {
      headers: { 'Content-Type': 'application/json' },
    });
    // console.log("Retrieve record response:", response.data);
    return response;
  } catch (error) {
    console.error('API error in retrieveRecord:', error.response?.data || error.message);
    throw error;
  }
};

export const AssignProject = async (requestData) => {
  // Validate requestData
  if (!requestData?.projectDetails || !requestData?.searchRequestId) {
    const missingFields = [];
    if (!requestData?.projectDetails) missingFields.push('projectDetails');
    if (!requestData?.searchRequestId) missingFields.push('searchRequestId');
    console.error("Missing required fields in searchParams:", missingFields);
    throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
  }
  // console.log("Updated retrieveRecord searchParams:", updatedSearchParams);
  try {
    const response = await axios.post(`${API_URL}/corporate/assignProject`, requestData, {
      headers: { 'Content-Type': 'application/json' },
    });
    // console.log("Retrieve record response:", response.data);
    return response;
  } catch (error) {
    console.error('API error in retrieveRecord:', error.response?.data || error.message);
    throw error;
  }
};

export const retrivalRecord = async (requestData) => {

  // Fetch agent data from localStorage
  const agentInfo = JSON.parse(localStorage.getItem('agentInfo')) || {};

  // Validate agent data
  if (!agentInfo.agentId || !agentInfo.agentUniqueKey || !agentInfo.orgName) {
    console.error("Missing agent data in localStorage:", agentInfo);
    throw new Error("Agent data is incomplete in localStorage. Required: id, agentUniqueKey, orgName");
  }

  // console.log(requestData)

  // Validate requestData
  if (!requestData.retriveReqData || !requestData.traceId) {
    const missingFields = [];
    if (!requestData.retriveReqData) missingFields.push('retriveReqData');
    if (!requestData.traceId) missingFields.push('traceId');
    console.error("Missing required fields in searchParams:", missingFields);
    throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
  }

  // Merge agent data into searchParams
  const updatedSearchParams = {
    ...requestData,
    agentInfo: {
      agentId: agentInfo.agentId,
      agentUniqueKey: agentInfo.agentUniqueKey,
      orgName: agentInfo.orgName,
    },
  };

  // console.log("Updated retrieveRecord searchParams:", updatedSearchParams);

  try {
    const response = await axios.post(`${API_URL}/retriveRecord`, updatedSearchParams, {
      headers: { 'Content-Type': 'application/json' },
    });
    // console.log("Retrieve record response:", response.data);
    return response;
  } catch (error) {
    console.error('API error in retrieveRecord:', error.response?.data || error.message);
    throw error;
  }
};

export const SeatMapping = async (requestData) => {
  try {
    const response = await axios.post(`${API_URL}/seat-map`, requestData,
      {
        headers: { 'Content-Type': 'application/json' },
      },
    );
    return response;
  } catch (error) {
    console.error(
      'API error in searchFlights:',
      error.response?.data || error.message,
    );
    throw error;
  }
};

export const merchandisingOfferReq = async (requestData) => {
  try {
    const response = await axios.post(`${API_URL}/merchandising-offer`, requestData,
      {
        headers: { 'Content-Type': 'application/json' },
      },
    );
    return response;
  } catch (error) {
    console.error(
      'API error in searchFlights:',
      error.response?.data || error.message,
    );
    throw error;
  }
};

export const merchandisingFullFillmentReq = async (requestData) => {
  try {
    const response = await axios.post(`${API_URL}/merchandising-fullfillment`, requestData,
      {
        headers: { 'Content-Type': 'application/json' },
      },
    );
    return response;
  } catch (error) {
    console.error(
      'API error in searchFlights:',
      error.response?.data || error.message,
    );
    throw error;
  }
};

export const AirTicketingReq = async (requestData) => {
  try {
    const response = await axios.post(`${API_URL}/air-ticketing`, requestData,
      {
        headers: { 'Content-Type': 'application/json' },
      },
    );
    return response;
  } catch (error) {
    console.error(
      'API error in searchFlights:',
      error.response?.data || error.message,
    );
    throw error;
  }
};

export const EmdIssuanceReq = async (requestData) => {
  try {
    const response = await axios.post(`${API_URL}/emd-issuance`, requestData,
      {
        headers: { 'Content-Type': 'application/json' },
      },
    );
    return response;
  } catch (error) {
    console.error(
      'API error in searchFlights:',
      error.response?.data || error.message,
    );
    throw error;
  }
};

export const AirCancelTicketingReq = async (requestData) => {
  try {
    const response = await axios.post(`${API_URL}/cancel-ticket`, requestData,
      {
        headers: { 'Content-Type': 'application/json' },
      },
    );
    return response;
  } catch (error) {
    console.error(
      'API error in searchFlights:',
      error.response?.data || error.message,
    );
    throw error;
  }
};

export const AirChangeTicketingReq = async (requestData) => {
  try {
    const response = await axios.post(`${API_URL}/change-ticket`, requestData,
      {
        headers: { 'Content-Type': 'application/json' },
      },
    );
    return response;
  } catch (error) {
    console.error(
      'API error in searchFlights:',
      error.response?.data || error.message,
    );
    throw error;
  }
};
