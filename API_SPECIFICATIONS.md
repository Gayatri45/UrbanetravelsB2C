# Urbane Agent Platform - API Specifications

## Table of Contents
1. [API Overview](#api-overview)
2. [Authentication & Authorization](#authentication--authorization)
3. [Agent Management APIs](#agent-management-apis)
4. [Corporate Management APIs](#corporate-management-apis)
5. [Flight Booking APIs](#flight-booking-apis)
6. [Hotel Booking APIs](#hotel-booking-apis)
7. [Visa Application APIs](#visa-application-apis)
8. [File Upload APIs](#file-upload-apis)
9. [External Integration APIs](#external-integration-apis)
10. [Error Handling & Status Codes](#error-handling--status-codes)

## API Overview

### Base Configuration
```
Base URL: http://localhost:3000
API Version: v1
Content-Type: application/json
Authentication: JWT Bearer Token
CORS: Enabled for multiple origins
Body Limit: 50MB
```

### Global Headers
```http
Content-Type: application/json
Authorization: Bearer {jwt_token}
X-Agent-Unique-Key: {agent_unique_key} (optional)
```

## Authentication & Authorization

### JWT Token Structure
```json
{
  "header": {
    "alg": "HS256",
    "typ": "JWT"
  },
  "payload": {
    "userId": "integer",
    "userRole": "string", // "agent", "staff", "corporate", "admin"
    "agentId": "integer",
    "agentUniqueKey": "string",
    "staffId": "integer", // if staff
    "corporateId": "integer", // if corporate
    "iat": "timestamp",
    "exp": "timestamp"
  }
}
```

### Token Validation Middleware
```javascript
function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid token' });
  }
}
```

## Agent Management APIs

### Agent Registration
```http
POST /api/agents/register
Content-Type: application/json
```

**Request Body:**
```json
{
  "orgName": "string (required)",
  "orgAddress": "string (required)",
  "gst": "string (required)",
  "yearOfIncorporation": "integer",
  "description": "string",
  "contactPersonName": "string (required)",
  "email": "string (required, unique)",
  "phoneNo": "string (required)",
  "pincode": "string",
  "state": "string",
  "city": "string",
  "country": "string",
  "website_url": "string",
  "fax": "string"
}
```

**Response (201 - Created):**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "registrationId": "integer",
    "email": "string",
    "status": "PENDING",
    "referenceNumber": "string"
  }
}
```

### Agent Login
```http
POST /api/agents/login
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "string (required)",
  "password": "string (required)"
}
```

**Response (200 - Success):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "string (JWT)",
    "user": {
      "agentId": "integer",
      "agentUniqueKey": "string",
      "orgName": "string",
      "email": "string",
      "isApproved": "boolean",
      "isLoginAvailable": "integer",
      "amount": "decimal"
    }
  }
}
```

### Update Agent Profile
```http
PUT /api/agents/profile/{agentId}
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "orgName": "string",
  "orgAddress": "string",
  "contactPersonName": "string",
  "phoneNo": "string",
  "description": "string",
  "website_url": "string",
  "orgLogo": "string (file path)"
}
```

**Response (200 - Success):**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "agentId": "integer",
    "updatedFields": ["array of updated field names"]
  }
}
```

### Get Agent Profile
```http
GET /api/agents/api/profile
Authorization: Bearer {token}
```

**Response (200 - Success):**
```json
{
  "success": true,
  "data": {
    "agentId": "integer",
    "agentUniqueKey": "string",
    "orgName": "string",
    "orgAddress": "string",
    "gst": "string",
    "contactPersonName": "string",
    "email": "string",
    "phoneNo": "string",
    "amount": "decimal",
    "isApproved": "boolean",
    "createdAt": "datetime",
    "updatedAt": "datetime"
  }
}
```

### Agent Amount Management
```http
POST /api/agents/amount
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "amount": "decimal (required)",
  "operation": "string (ADD/SUBTRACT)",
  "description": "string",
  "transactionType": "string"
}
```

```http
GET /api/agents/amount/{agentId}
Authorization: Bearer {token}
```

**Response (200 - Success):**
```json
{
  "success": true,
  "data": {
    "agentId": "integer",
    "currentBalance": "decimal",
    "transactions": [
      {
        "transactionId": "integer",
        "amount": "decimal",
        "operation": "string",
        "description": "string",
        "timestamp": "datetime"
      }
    ]
  }
}
```

## Corporate Management APIs

### Corporate Login
```http
POST /api/corporate/login
Content-Type: application/json
```

**Request Body:**
```json
{
  "username": "string (required)",
  "password": "string (required)"
}
```

**Response (200 - Success):**
```json
{
  "success": true,
  "message": "Corporate login successful",
  "data": {
    "token": "string (JWT)",
    "corporate": {
      "cooperateId": "integer",
      "username": "string",
      "orgName": "string",
      "role": "corporate"
    }
  }
}
```

### Get Productions
```http
GET /api/corporate/productions
Authorization: Bearer {token}
```

**Response (200 - Success):**
```json
{
  "success": true,
  "data": {
    "productions": [
      {
        "productionId": "integer",
        "productionName": "string",
        "productionType": "string",
        "status": "string",
        "startDate": "date",
        "endDate": "date",
        "budget": "decimal",
        "currency": "string",
        "projectCount": "integer"
      }
    ]
  }
}
```

### Get Projects
```http
GET /api/corporate/projects
Authorization: Bearer {token}
Query Parameters: ?productionId={integer}
```

**Response (200 - Success):**
```json
{
  "success": true,
  "data": {
    "projects": [
      {
        "projectId": "integer",
        "projectName": "string",
        "productionId": "integer",
        "status": "string",
        "startDate": "date",
        "endDate": "date",
        "budget": "decimal",
        "assignedStaff": [
          {
            "staffId": "integer",
            "staffName": "string",
            "role": "string"
          }
        ]
      }
    ]
  }
}
```

### Create Project
```http
POST /api/corporate/createProjects
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "projectName": "string (required)",
  "productionId": "integer (required)",
  "description": "string",
  "startDate": "date",
  "endDate": "date",
  "budget": "decimal",
  "currency": "string",
  "assignedStaff": [
    {
      "staffId": "integer",
      "role": "string",
      "permissions": ["array of permissions"]
    }
  ]
}
```

**Response (201 - Created):**
```json
{
  "success": true,
  "message": "Project created successfully",
  "data": {
    "projectId": "integer",
    "projectName": "string",
    "status": "CREATED"
  }
}
```

### Assign Staff to Project
```http
POST /api/corporate/assignProject
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "projectId": "integer (required)",
  "staffAssignments": [
    {
      "staffId": "integer (required)",
      "role": "string (required)",
      "permissions": {
        "bookingLimit": "decimal",
        "requiresApproval": "boolean",
        "serviceTypes": ["flights", "hotels", "visas"]
      }
    }
  ]
}
```

## Flight Booking APIs

### Flight Search
```http
POST /api/flight-search
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "origin": "string (required) - IATA code",
  "destination": "string (required) - IATA code",
  "departureDate": "date (required) - YYYY-MM-DD",
  "returnDate": "date (optional) - YYYY-MM-DD",
  "passengers": {
    "adults": "integer (required, min: 1, max: 9)",
    "children": "integer (optional, max: 8)",
    "infants": "integer (optional, max: 2)"
  },
  "travelClass": "string (optional) - Economy/Business/First",
  "directFlight": "boolean (optional)",
  "flexibleDates": "boolean (optional)"
}
```

**Response (200 - Success):**
```json
{
  "success": true,
  "searchId": "string",
  "data": {
    "outboundFlights": [
      {
        "flightId": "string",
        "airline": {
          "code": "string",
          "name": "string"
        },
        "flightNumber": "string",
        "aircraft": "string",
        "departure": {
          "airport": "string",
          "terminal": "string",
          "time": "datetime"
        },
        "arrival": {
          "airport": "string", 
          "terminal": "string",
          "time": "datetime"
        },
        "duration": "integer (minutes)",
        "stops": "integer",
        "pricing": {
          "basePrice": "decimal",
          "taxes": "decimal",
          "totalPrice": "decimal",
          "currency": "string"
        },
        "fareRules": {
          "cancellation": "string",
          "changes": "string",
          "baggage": "string"
        },
        "availability": {
          "economy": "integer",
          "business": "integer",
          "first": "integer"
        }
      }
    ],
    "returnFlights": [], // Same structure if return date provided
    "searchCriteria": {
      "origin": "string",
      "destination": "string", 
      "departureDate": "date",
      "returnDate": "date",
      "passengers": "object"
    }
  }
}
```

### Flight Booking
```http
POST /api/flight-booking
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "searchId": "string (required)",
  "selectedFlights": {
    "outbound": "string (flightId)",
    "return": "string (flightId, optional)"
  },
  "travelers": [
    {
      "type": "string (ADT/CHD/INF)",
      "title": "string (Mr/Ms/Mrs)",
      "firstName": "string (required)",
      "lastName": "string (required)",
      "dateOfBirth": "date (required)",
      "gender": "string (M/F)",
      "nationality": "string",
      "passportNumber": "string",
      "passportExpiry": "date",
      "passportCountry": "string",
      "email": "string",
      "phone": "string",
      "specialRequests": ["array of strings"],
      "seatPreference": "string",
      "mealPreference": "string"
    }
  ],
  "contactDetails": {
    "email": "string (required)",
    "phone": "string (required)",
    "address": "string"
  },
  "additionalServices": {
    "seats": [
      {
        "travelerIndex": "integer",
        "seatNumber": "string",
        "price": "decimal"
      }
    ],
    "baggage": [
      {
        "travelerIndex": "integer", 
        "weight": "integer",
        "price": "decimal"
      }
    ],
    "meals": [
      {
        "travelerIndex": "integer",
        "mealType": "string",
        "price": "decimal"
      }
    ]
  },
  "projectId": "integer (optional, for corporate bookings)",
  "remarks": "string"
}
```

**Response (201 - Created):**
```json
{
  "success": true,
  "message": "Flight booking created",
  "data": {
    "bookingId": "string",
    "pnr": "string",
    "status": "CONFIRMED",
    "totalAmount": "decimal",
    "currency": "string",
    "paymentRequired": "boolean",
    "paymentUrl": "string (if payment required)",
    "bookingDetails": {
      "flights": ["array of confirmed flight details"],
      "travelers": ["array of traveler information"],
      "services": ["array of additional services"]
    },
    "documents": {
      "eTicket": "string (URL)",
      "invoice": "string (URL)",
      "itinerary": "string (URL)"
    }
  }
}
```

### Flight Booking Status
```http
GET /api/flight-booking/{bookingId}
Authorization: Bearer {token}
```

**Response (200 - Success):**
```json
{
  "success": true,
  "data": {
    "bookingId": "string",
    "pnr": "string",
    "status": "string",
    "createdAt": "datetime",
    "updatedAt": "datetime",
    "flightDetails": ["array of flight information"],
    "travelerDetails": ["array of traveler information"],
    "paymentStatus": "string",
    "totalAmount": "decimal",
    "currency": "string",
    "documents": {
      "eTicket": "string (URL)",
      "invoice": "string (URL)"
    }
  }
}
```

## Hotel Booking APIs

### Hotel Search
```http
POST /api/hotel-search
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "destination": "string (required) - City/Location",
  "checkIn": "date (required) - YYYY-MM-DD",
  "checkOut": "date (required) - YYYY-MM-DD", 
  "rooms": [
    {
      "adults": "integer (required, min: 1, max: 4)",
      "children": "integer (optional, max: 3)",
      "childAges": ["array of integers (if children > 0)"]
    }
  ],
  "filters": {
    "priceRange": {
      "min": "decimal",
      "max": "decimal"
    },
    "starRating": ["array of integers 1-5"],
    "amenities": ["array of amenity strings"],
    "propertyType": ["Hotel", "Resort", "Apartment", "Villa"]
  },
  "sortBy": "string (price/rating/distance)"
}
```

**Response (200 - Success):**
```json
{
  "success": true,
  "searchId": "string",
  "data": {
    "hotels": [
      {
        "hotelId": "string",
        "name": "string",
        "starRating": "integer",
        "address": "string",
        "location": {
          "latitude": "decimal",
          "longitude": "decimal",
          "city": "string",
          "country": "string"
        },
        "images": ["array of image URLs"],
        "amenities": ["array of amenity strings"],
        "rating": {
          "score": "decimal",
          "reviewCount": "integer"
        },
        "rooms": [
          {
            "roomId": "string",
            "roomType": "string",
            "bedType": "string",
            "maxOccupancy": "integer",
            "size": "string",
            "amenities": ["array of room amenities"],
            "images": ["array of room image URLs"],
            "pricing": {
              "basePrice": "decimal",
              "taxes": "decimal",
              "totalPrice": "decimal",
              "currency": "string",
              "pricePerNight": "decimal"
            },
            "cancellationPolicy": {
              "freeCancellation": "boolean",
              "cancellationDeadline": "datetime",
              "cancellationFee": "decimal"
            },
            "boardBasis": "string (RO/BB/HB/FB/AI)",
            "availability": "integer"
          }
        ]
      }
    ],
    "searchCriteria": {
      "destination": "string",
      "checkIn": "date",
      "checkOut": "date",
      "rooms": "array"
    },
    "totalResults": "integer"
  }
}
```

### Hotel Booking
```http
POST /api/hotel-booking
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "searchId": "string (required)",
  "hotelId": "string (required)",
  "roomId": "string (required)",
  "primaryGuest": {
    "title": "string (Mr/Ms/Mrs)",
    "firstName": "string (required)",
    "lastName": "string (required)",
    "email": "string (required)",
    "phone": "string (required)",
    "nationality": "string"
  },
  "guests": [
    {
      "title": "string",
      "firstName": "string (required)",
      "lastName": "string (required)",
      "age": "integer",
      "type": "string (Adult/Child)"
    }
  ],
  "specialRequests": "string",
  "estimatedArrival": "time",
  "projectId": "integer (optional, for corporate bookings)",
  "remarks": "string"
}
```

**Response (201 - Created):**
```json
{
  "success": true,
  "message": "Hotel booking created",
  "data": {
    "bookingId": "string",
    "confirmationNumber": "string",
    "status": "CONFIRMED",
    "hotelDetails": {
      "name": "string",
      "address": "string",
      "contact": {
        "phone": "string",
        "email": "string"
      }
    },
    "bookingDetails": {
      "checkIn": "date",
      "checkOut": "date",
      "nights": "integer",
      "roomType": "string",
      "boardBasis": "string"
    },
    "pricing": {
      "totalAmount": "decimal",
      "currency": "string",
      "breakdown": {
        "baseAmount": "decimal",
        "taxes": "decimal",
        "fees": "decimal"
      }
    },
    "cancellationPolicy": "object",
    "voucher": "string (URL)"
  }
}
```

## Visa Application APIs

### Get Visa Countries
```http
GET /api/visa/countries
```

**Response (200 - Success):**
```json
{
  "success": true,
  "data": {
    "countries": [
      {
        "countryId": "integer",
        "countryName": "string",
        "countryCode": "string",
        "image": "string (URL)",
        "status": "string (ACTIVE/INACTIVE)",
        "visaTypes": [
          {
            "typeId": "integer",
            "typeName": "string",
            "status": "string"
          }
        ]
      }
    ]
  }
}
```

### Get Visa Types for Country
```http
GET /api/visa/types/{countryId}
```

**Response (200 - Success):**
```json
{
  "success": true,
  "data": {
    "countryId": "integer",
    "countryName": "string",
    "visaTypes": [
      {
        "typeId": "integer",
        "typeName": "string",
        "validities": [
          {
            "validity": "string",
            "fees": {
              "embassyFee": "decimal",
              "vfsFee": "decimal",
              "applicationFee": "decimal",
              "gstPercent": "decimal",
              "totalFee": "decimal",
              "currency": "string"
            }
          }
        ]
      }
    ]
  }
}
```

### Submit Visa Application
```http
POST /api/visa/application
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "countryId": "integer (required)",
  "visaTypeId": "integer (required)",
  "validity": "string (required)",
  "travelers": [
    {
      "personalInfo": {
        "firstName": "string (required)",
        "lastName": "string (required)",
        "dateOfBirth": "date (required)",
        "placeOfBirth": "string",
        "nationality": "string (required)",
        "gender": "string (required)",
        "maritalStatus": "string"
      },
      "passportInfo": {
        "passportNumber": "string (required)",
        "issueDate": "date (required)",
        "expiryDate": "date (required)",
        "placeOfIssue": "string (required)",
        "issuingAuthority": "string"
      },
      "contactInfo": {
        "email": "string (required)",
        "phone": "string (required)",
        "address": {
          "street": "string",
          "city": "string",
          "state": "string",
          "postalCode": "string",
          "country": "string"
        }
      },
      "employmentInfo": {
        "occupation": "string",
        "employer": "string",
        "workAddress": "string",
        "salary": "decimal",
        "duration": "string"
      },
      "travelInfo": {
        "purposeOfVisit": "string",
        "intendedDate": "date",
        "duration": "string",
        "accommodation": "string"
      },
      "documents": {
        "passportScan": "string (file path)",
        "photo": "string (file path)",
        "aadharFront": "string (file path)",
        "aadharBack": "string (file path)",
        "bankStatement": "string (file path)",
        "employmentLetter": "string (file path)",
        "additionalDocs": ["array of file paths"]
      }
    }
  ],
  "projectId": "integer (optional, for corporate applications)"
}
```

**Response (201 - Created):**
```json
{
  "success": true,
  "message": "Visa application submitted successfully",
  "data": {
    "applicationId": "string",
    "referenceNumber": "string",
    "status": "SUBMITTED",
    "countryName": "string",
    "visaType": "string",
    "validity": "string",
    "travelers": [
      {
        "travelerId": "string",
        "name": "string",
        "passportNumber": "string"
      }
    ],
    "fees": {
      "totalAmount": "decimal",
      "currency": "string",
      "breakdown": "object"
    },
    "processingTime": "string",
    "nextSteps": ["array of next step descriptions"]
  }
}
```

## File Upload APIs

### Upload Images
```http
POST /api/upload
Authorization: Bearer {token}
Content-Type: multipart/form-data
```

**Form Data:**
```
image: File (required) - Image file
locatorCode: string (optional) - Booking reference
searchId: string (optional) - Search reference
```

**Response (200 - Success):**
```json
{
  "success": true,
  "message": "File uploaded successfully",
  "data": {
    "url": "string (file access URL)",
    "filename": "string",
    "mimetype": "string",
    "size": "integer (bytes)",
    "path": "string (server file path)"
  }
}
```

### Upload PDFs
```http
POST /api/upload-pdf
Authorization: Bearer {token}  
Content-Type: multipart/form-data
```

**Form Data:**
```
pdf: File (required) - PDF file
documentType: string (optional) - Type of document
bookingId: string (optional) - Associated booking
```

**Response (200 - Success):**
```json
{
  "success": true,
  "message": "PDF uploaded successfully", 
  "data": {
    "path": "string (relative file path)",
    "filename": "string",
    "mimetype": "string",
    "size": "integer (bytes)"
  }
}
```

## External Integration APIs

### Travelport Authentication
```http
GET /api/exchange/authenticate
Authorization: Bearer {token}
```

**Response (200 - Success):**
```json
{
  "status": "success",
  "message": "Authentication successful",
  "tokenPreview": "string (first 20 chars of token)",
  "expiresIn": "integer (seconds)"
}
```

### Travelport Eligibility Check
```http
GET /api/exchange/eligibility/{value}?type={ticket|locator}
Authorization: Bearer {token}
```

**Parameters:**
- `value`: Ticket number or locator code
- `type`: Either "ticket" or "locator"

**Response (200 - Success):**
```json
{
  "status": "success",
  "isEligible": "boolean",
  "data": {
    "eligibilityStatus": "string",
    "restrictions": "array",
    "allowedOperations": "array",
    "fees": {
      "changeFee": "decimal",
      "cancellationFee": "decimal"
    }
  }
}
```

### Get Airports Data
```http
GET /api/airports
```

**Response (200 - Success):**
```json
{
  "success": true,
  "data": {
    "airports": [
      {
        "code": "string (IATA code)",
        "name": "string",
        "cityCode": "string",
        "countryCode": "string"
      }
    ],
    "totalCount": "integer",
    "lastUpdated": "datetime"
  }
}
```

### Get Cities Data  
```http
GET /api/airportscity
```

**Response (200 - Success):**
```json
{
  "success": true,
  "data": {
    "cities": [
      {
        "code": "string",
        "name": "string",
        "countryCode": "string",
        "stateCode": "string"
      }
    ],
    "totalCount": "integer",
    "lastUpdated": "datetime"
  }
}
```

### Get Countries Data
```http
GET /api/country
```

**Response (200 - Success):**
```json
{
  "success": true,
  "data": {
    "countries": [
      {
        "code": "string",
        "name": "string", 
        "currencyCode": "string"
      }
    ],
    "totalCount": "integer"
  }
}
```

### Get Equipment Data
```http
GET /api/equipment
```

**Response (200 - Success):**
```json
{
  "success": true,
  "data": {
    "equipments": [
      {
        "code": "string",
        "description": "string"
      }
    ],
    "totalCount": "integer"
  }
}
```

## Error Handling & Status Codes

### HTTP Status Codes
```
200 - OK: Request successful
201 - Created: Resource created successfully
400 - Bad Request: Invalid request data
401 - Unauthorized: Authentication required
403 - Forbidden: Access denied
404 - Not Found: Resource not found
422 - Unprocessable Entity: Validation errors
429 - Too Many Requests: Rate limit exceeded
500 - Internal Server Error: Server error
502 - Bad Gateway: External service error
503 - Service Unavailable: Service temporarily unavailable
```

### Error Response Format
```json
{
  "success": false,
  "error": {
    "code": "string (error code)",
    "message": "string (human readable message)",
    "details": "string or object (additional error details)",
    "timestamp": "datetime",
    "requestId": "string (for debugging)"
  },
  "validation": {
    "field1": ["array of validation errors"],
    "field2": ["array of validation errors"]
  }
}
```

### Common Error Codes
```
AUTH_001 - Invalid credentials
AUTH_002 - Token expired
AUTH_003 - Insufficient permissions
VALID_001 - Required field missing
VALID_002 - Invalid format
VALID_003 - Value out of range
BOOK_001 - Booking not found
BOOK_002 - Booking already confirmed
BOOK_003 - Insufficient balance
API_001 - External API error
API_002 - Service unavailable
FILE_001 - File too large
FILE_002 - Invalid file type
```

### Rate Limiting
```http
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1640995200
Retry-After: 3600
```

### API Versioning
```http
Accept: application/vnd.api+json;version=1
API-Version: 1.0
```

### Pagination
```http
GET /api/bookings?page=1&limit=50&sort=createdAt:desc

Response Headers:
X-Total-Count: 1500
X-Page: 1
X-Per-Page: 50
X-Total-Pages: 30
Link: </api/bookings?page=2>; rel="next", </api/bookings?page=30>; rel="last"
```

**Paginated Response:**
```json
{
  "success": true,
  "data": ["array of results"],
  "meta": {
    "currentPage": 1,
    "perPage": 50,
    "totalPages": 30,
    "totalCount": 1500,
    "hasNext": true,
    "hasPrev": false
  },
  "links": {
    "first": "string (URL)",
    "last": "string (URL)", 
    "next": "string (URL)",
    "prev": "string (URL)"
  }
}
```

This comprehensive API specification provides complete documentation for all endpoints in the Urbane Agent platform, including request/response formats, authentication requirements, and error handling patterns.