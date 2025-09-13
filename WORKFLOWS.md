# Urbane Agent Platform - Detailed Workflows

## Table of Contents
1. [Flight Booking Workflow](#flight-booking-workflow)
2. [Hotel Booking Workflow](#hotel-booking-workflow)
3. [Visa Application Workflow](#visa-application-workflow)
4. [Corporate Project Workflow](#corporate-project-workflow)
5. [Agent Registration Workflow](#agent-registration-workflow)
6. [Payment Processing Workflow](#payment-processing-workflow)
7. [Document Management Workflow](#document-management-workflow)
8. [External API Integration Workflows](#external-api-integration-workflows)

## Flight Booking Workflow

### Complete Flight Booking Process

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                         FLIGHT BOOKING WORKFLOW                                 │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│ PHASE 1: SEARCH & DISCOVERY                                                     │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  User Input ──▶ Search API ──▶ Travelport UAPI ──▶ Results Cache ──▶ UI    │ │
│ │      │              │               │                    │            │     │ │
│ │  • Origin        • Validation   • SOAP Request      • SearchRequest  • List │ │
│ │  • Destination   • Format       • XML Parse         • Database Save  • Sort │ │
│ │  • Travel Dates  • Auth Check   • Flight Search     • Pricing Store  • Filter│ │
│ │  • Passengers    • Rate Limit   • Availability      • Segment Store  • Select│ │
│ │  • Preferences   • Security     • Pricing Check     • Cache 30min    • Compare│ │
│ │                                                                             │ │
│ │  Business Rules:                                                            │ │
│ │  • Minimum 1 hour advance booking                                           │ │
│ │  • Maximum 11 months advance booking                                        │ │
│ │  • Agent markup applied to base fares                                       │ │
│ │  • Currency conversion based on agent preference                            │ │
│ │  • Seat availability checked in real-time                                   │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 2: SELECTION & CUSTOMIZATION                                             │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Flight Select ──▶ Fare Rules ──▶ Add-ons ──▶ Seat Selection ──▶ Summary   │ │
│ │       │                │             │            │               │         │ │
│ │  • Flight Choice   • Cancellation • Baggage   • Seat Map      • Total      │ │
│ │  • Fare Type       • Changes      • Meals     • Preferences   • Breakdown  │ │
│ │  • Cabin Class     • Restrictions • Insurance • Availability  • Taxes      │ │
│ │  • Timing          • Penalties    • Services  • Extra Cost    • Fees       │ │
│ │                                                                             │ │
│ │  Validation Rules:                                                          │ │
│ │  • Fare availability reconfirmed                                            │ │
│ │  • Seat selection validated                                                 │ │
│ │  • Add-on services checked                                                  │ │
│ │  • Total price calculated with all taxes                                    │ │
│ │  • Terms & conditions acceptance required                                   │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 3: TRAVELER INFORMATION                                                  │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Passenger Info ──▶ Document Upload ──▶ Contact Details ──▶ Verification    │ │
│ │       │                    │                   │                │           │ │
│ │  • Name (as passport)  • Passport Scan    • Email         • Data Valid    │ │
│ │  • Date of Birth       • ID Documents     • Phone         • Doc Check     │ │
│ │  • Gender              • Visa (if req)    • Emergency     • Requirements  │ │
│ │  • Nationality         • Travel History   • Special Needs • Completeness  │ │
│ │                                                                             │ │
│ │  FlightTravelers Table Structure:                                           │ │
│ │  • flightBookingId (FK)                                                     │ │
│ │  • personalInfo (encrypted)                                                 │ │
│ │  • documentUrls (file paths)                                                │ │
│ │  • specialRequests (JSON)                                                   │ │
│ │  • seatAssignments (JSON)                                                   │ │
│ │  • mealPreferences (JSON)                                                   │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 4: PAYMENT & CONFIRMATION                                                │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Payment Gateway ──▶ Transaction ──▶ Booking API ──▶ PNR Generation ──▶    │ │
│ │       │                    │              │               │           │     │ │
│ │  • Razorpay        • Amount Verify   • Travelport   • Confirmation  • SMS  │ │
│ │  • Card Details    • Security Check  • SOAP Call    • Locator Code  • Email│ │
│ │  • Processing      • Fraud Detection • XML Response • Ticket Issue  • PDF  │ │
│ │  • Authorization   • Payment Confirm • Error Handle • Status Update • Store│ │
│ │                                                                             │ │
│ │  Database Updates:                                                          │ │
│ │  1. SearchRequest.bookingStatus = 'CONFIRMED'                               │ │
│ │  2. FlightBooking.Status = 'CONFIRMED'                                      │ │
│ │  3. FlightBooking.LocatorCode = PNR                                         │ │
│ │  4. Payment record creation                                                 │ │
│ │  5. Ticket generation                                                       │ │
│ │  6. Email/SMS notifications                                                 │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 5: POST-BOOKING SERVICES                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Booking Confirmation ──▶ Modifications ──▶ Support ──▶ Travel Day         │ │
│ │          │                      │             │            │                │ │
│ │  • E-ticket Send        • Date Changes   • Help Desk  • Check-in       │ │
│ │  • Itinerary PDF        • Cancellations  • Queries    • Status Updates │ │
│ │  • SMS Alerts           • Upgrades       • Refunds    • Notifications  │ │
│ │  • Calendar Events      • Seat Changes   • Issues     • Travel Docs    │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### Flight Booking State Machine

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                         FLIGHT BOOKING STATES                                   │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│                            ┌─────────────┐                                     │
│                            │   INITIAL   │                                     │
│                            │             │                                     │
│                            │ • New Search│                                     │
│                            │ • No Selection│                                   │
│                            └──────┬──────┘                                     │
│                                   │ user selects flight                        │
│                                   ▼                                            │
│                            ┌─────────────┐                                     │
│                            │  SELECTED   │                                     │
│                            │             │                                     │
│                            │ • Flight    │                                     │
│                            │   Chosen    │                                     │
│                            │ • Fare Lock │                                     │
│                            └──────┬──────┘                                     │
│                                   │ add traveler info                          │
│                                   ▼                                            │
│                   ┌─────────────────────────────────┐                          │
│                   │          PROCESSING             │                          │
│                   │                                 │                          │
│                   │ • Traveler Details Added        │                          │
│                   │ • Documents Uploaded            │                          │
│                   │ • Validation in Progress        │                          │
│                   └─────────────┬───────────────────┘                          │
│                                 │ payment initiated                            │
│                                 ▼                                              │
│            ┌─────────────────────────────────────────────────────────┐         │
│            │                    PAYMENT_PENDING                      │         │
│            │                                                         │         │
│            │ • Payment Gateway Processing                            │         │
│            │ • User on Payment Page                                  │         │
│            │ • Reservation Held (15 min timeout)                     │         │
│            └─────┬─────────────────────────────────┬─────────────────┘         │
│                  │ success                        │ failure/timeout           │
│                  ▼                                ▼                           │
│        ┌─────────────┐                  ┌─────────────────────┐               │
│        │ CONFIRMED   │                  │      CANCELLED      │               │
│        │             │                  │                     │               │
│        │ • PNR       │                  │ • Payment Failed    │               │
│        │   Generated │                  │ • Timeout           │               │
│        │ • Tickets   │                  │ • User Cancelled    │               │
│        │   Issued    │                  │ • Seat Released     │               │
│        │ • Email Sent│                  └─────────────────────┘               │
│        └──────┬──────┘                                                        │
│               │ post-booking actions                                          │
│               ▼                                                               │
│    ┌─────────────────────────────────┐                                       │
│    │         ACTIVE              │                                       │
│    │                                 │                                       │
│    │ • Booking Complete              │                                       │
│    │ • Available for Modifications   │                                       │
│    │ • Travel Documents Ready        │                                       │
│    │ • Support Available             │                                       │
│    └─────────────────────────────────┘                                       │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## Hotel Booking Workflow

### Hotel Booking Process

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                          HOTEL BOOKING WORKFLOW                                 │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│ PHASE 1: SEARCH & DISCOVERY                                                     │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Location Input ──▶ Hotel Search ──▶ API Integration ──▶ Results Display    │ │
│ │       │                   │                │                   │            │ │
│ │  • Destination       • Date Range     • Multiple APIs    • Hotel List     │ │
│ │  • Check-in Date     • Room Count     • Rate Shopping    • Price Compare   │ │
│ │  • Check-out Date    • Guest Count    • Availability     • Photo Gallery   │ │
│ │  • Rooms & Guests    • Preferences    • Real-time       • Amenities List  │ │
│ │                                                                             │ │
│ │  Search Criteria:                                                           │ │
│ │  • Location (city, landmark, airport)                                       │ │
│ │  • Stay duration (min 1 night, max 30 nights)                              │ │
│ │  • Room configuration (adults, children, infants)                           │ │
│ │  • Property type (hotel, resort, apartment)                                 │ │
│ │  • Price range filters                                                      │ │
│ │  • Star rating filters                                                      │ │
│ │  • Amenity filters                                                          │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 2: HOTEL SELECTION & DETAILS                                             │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Hotel Details ──▶ Room Types ──▶ Rate Comparison ──▶ Policy Review ──▶     │ │
│ │       │                │              │                    │           │    │ │
│ │  • Property Info   • Room Categories • Pricing Tiers  • Cancellation  • Add│ │
│ │  • Location Map    • Amenities       • Package Deals  • No-show       • to │ │
│ │  • Photo Gallery   • Availability    • Board Basis    • Payment       • Cart│ │
│ │  • Reviews/Rating  • Occupancy       • Special Offers • Modifications  •    │ │
│ │                                                                             │ │
│ │  Room Selection Options:                                                    │ │
│ │  • Standard, Deluxe, Suite categories                                       │ │
│ │  • Bed type preferences                                                     │ │
│ │  • View preferences (ocean, city, garden)                                   │ │
│ │  • Floor level preferences                                                  │ │
│ │  • Accessibility requirements                                               │ │
│ │  • Additional services (late check-in, early check-out)                     │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 3: GUEST INFORMATION & BOOKING                                           │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Guest Details ──▶ Special Requests ──▶ Payment ──▶ Confirmation ──▶       │ │
│ │       │                  │                 │            │            │      │ │
│ │  • Primary Guest    • Room Preferences • Gateway     • Booking ID   • Email │ │
│ │  • Additional       • Meal Requests    • Processing  • Voucher      • SMS   │ │
│ │    Guests           • Transport Needs   • Secure     • Itinerary    • PDF   │ │
│ │  • Contact Info     • Celebration      • Confirmation• Hotel Notify • Store │ │
│ │                                                                             │ │
│ │  HotelsBookings Table Updates:                                              │ │
│ │  • booking_id (unique identifier)                                           │ │
│ │  • agent_id (booking agent)                                                 │ │
│ │  • hotel_code & hotel_name                                                  │ │
│ │  • check_in & check_out dates                                               │ │
│ │  • total_net (pricing)                                                      │ │
│ │  • status (CONFIRMED/PENDING/CANCELLED)                                     │ │
│ │  • guest information                                                        │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 4: POST-BOOKING MANAGEMENT                                               │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Booking Mgmt ──▶ Modifications ──▶ Communication ──▶ Check-in Support      │ │
│ │       │               │                  │                   │              │ │
│ │  • View Booking   • Date Changes    • Hotel Contact     • Pre-arrival    │ │
│ │  • Download       • Room Upgrades   • Guest Services    • Mobile Key     │ │
│ │    Voucher        • Cancellations   • Special Requests  • Digital        │ │
│ │  • Status Track   • Add Services    • Issue Resolution  • Check-in       │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## Visa Application Workflow

### Complete Visa Application Process

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                         VISA APPLICATION WORKFLOW                               │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│ PHASE 1: COUNTRY & VISA TYPE SELECTION                                         │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Country Select ──▶ Visa Types ──▶ Requirements ──▶ Fee Calculation ──▶     │ │
│ │       │                 │              │                 │             │    │ │
│ │  • Destination      • Tourist      • Document List  • Embassy Fee   • Show │ │
│ │    Country          • Business     • Photo Specs    • VFS Fee       • Total│ │
│ │  • Purpose of       • Transit      • Form Details   • Service Fee   • Break │ │
│ │    Visit            • Medical      • Processing     • GST          • down  │ │
│ │  • Nationality      • Student      • Time          • Application   •      │ │
│ │    Check            • Work         • Interview      • Fee          •      │ │
│ │                                                                             │ │
│ │  Data Sources:                                                              │ │
│ │  • adminurbane.VisaCountries (active countries)                             │ │
│ │  • adminurbane.VisaTypes (visa categories by country)                       │ │
│ │  • adminurbane.VisaFees (pricing by type and validity)                      │ │
│ │  • Document requirements matrix                                             │ │
│ │  • Processing time estimates                                                │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 2: APPLICATION FORM & PERSONAL DETAILS                                   │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Personal Info ──▶ Travel History ──▶ Family Details ──▶ Employment ──▶    │ │
│ │       │                 │                  │                 │         │   │ │
│ │  • Full Name        • Previous      • Spouse Details   • Current     • Edu │ │
│ │  • Date of Birth    • Visas         • Children Info    • Employer    • cation│ │
│ │  • Passport Info    • Travel        • Parents Info     • Salary      • Back │ │
│ │  • Contact Details  • Dates         • Emergency       • Duration    • ground│ │
│ │  • Address          • Countries     • Contact         • Position    •     │ │
│ │                                                                             │ │
│ │  Validation Rules:                                                          │ │
│ │  • Passport validity (minimum 6 months from travel)                         │ │
│ │  • Age verification (birth date vs passport)                                │ │
│ │  • Contact information verification                                         │ │
│ │  • Address proof requirements                                               │ │
│ │  • Employment verification needs                                            │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 3: DOCUMENT COLLECTION & UPLOAD                                          │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Doc Checklist ──▶ Upload Process ──▶ Verification ──▶ Quality Check ──▶   │ │
│ │       │                │                   │               │            │   │ │
│ │  • Passport Scan   • File Upload     • Format Check  • Size Check    • All │ │
│ │  • Photo (Specs)   • Multiple Files  • Content       • Quality       • Docs│ │
│ │  • Bank Statement  • Progress Track  • Verification  • Clarity       • Ready│ │
│ │  • Employment      • Auto-rotate     • Document Type • Completeness  •     │ │
│ │  • Address Proof   • Compress        • Authenticity  • Requirements  •     │ │
│ │                                                                             │ │
│ │  Document Security:                                                         │ │
│ │  • Files encrypted at rest                                                  │ │
│ │  • Individual IV for each document                                          │ │
│ │  • Secure file path storage                                                 │ │
│ │  • Access logging and audit trail                                           │ │
│ │  • Automatic deletion after processing                                      │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 4: REVIEW, PAYMENT & SUBMISSION                                          │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Final Review ──▶ Payment ──▶ Embassy Submit ──▶ Tracking ──▶ Status ──▶   │ │
│ │       │             │             │                │           │        │   │ │
│ │  • Application  • Fee Payment • Form Submission • Application • Processing│ │
│ │    Summary      • Receipt     • Document Pack   • Reference   • Status   │ │
│ │  • Document     • Transaction • Appointment     • Tracking    • Updates  │ │
│ │    List         • Confirmation• Booking        • Number      • Timeline  │ │
│ │  • Terms Accept • Gateway     • Schedule       • Communication• Result   │ │
│ │                                                                             │ │
│ │  Database Updates:                                                          │ │
│ │  • VisaBookings.status = 'SUBMITTED'                                        │ │
│ │  • VisaTravellers records created with encryption                           │ │
│ │  • Payment transaction recorded                                             │ │
│ │  • Document references stored securely                                      │ │
│ │  • Booking confirmation generated                                           │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 5: PROCESSING & DELIVERY                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Embassy Process ──▶ Status Updates ──▶ Decision ──▶ Delivery ──▶ Closure  │ │
│ │        │                  │                │            │           │       │ │
│ │  • Document Review   • Processing    • Approval    • Passport     • Case   │ │
│ │  • Background Check  • Status        • Rejection   • Collection   • Close  │ │
│ │  • Interview (if     • Updates       • Additional  • Courier      • Archive │ │
│ │    required)         • Timeline      • Documents   • Digital      • Report │ │
│ │  • Verification      • Communication • Appeal      • Delivery     •        │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## Corporate Project Workflow

### Corporate Project Management Process

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                       CORPORATE PROJECT WORKFLOW                                │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│ PHASE 1: PRODUCTION SETUP                                                      │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Corporate Login ──▶ Production Dashboard ──▶ Create Production ──▶ Setup   │ │
│ │       │                      │                        │              │      │ │
│ │  • Authentication       • View Active          • Production    • Budget     │ │
│ │  • Role Verification    • Productions          • Name         • Timeline    │ │
│ │  • Session Start        • Budget Overview      • Type         • Resources   │ │
│ │  • Permission Check     • Staff Assignment     • Description  • Approval    │ │
│ │                         • Recent Activity      • Duration     • Workflow    │ │
│ │                                                                             │ │
│ │  Production Types:                                                          │ │
│ │  • Feature Films                                                            │ │
│ │  • TV Series/Shows                                                          │ │
│ │  • Commercials                                                              │ │
│ │  • Music Videos                                                             │ │
│ │  • Corporate Events                                                         │ │
│ │  • Documentaries                                                            │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 2: PROJECT CREATION & PLANNING                                           │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Project Planning ──▶ Team Assembly ──▶ Budget Allocation ──▶ Timeline ──▶  │ │
│ │        │                   │                  │                  │      │   │ │
│ │  • Project Details    • Staff         • Travel Budget      • Shoot     • Go │ │
│ │  • Location Scouting  • Selection     • Accommodation      • Schedule   • Live│ │
│ │  • Shooting Schedule  • Roles         • Transport          • Delivery   •    │ │
│ │  • Travel Requirements• Assignment    • Per Diem           • Review     •    │ │
│ │  • Crew Size          • Approval      • Emergency Fund    • Milestones •    │ │
│ │                                                                             │ │
│ │  Project Database Schema:                                                   │ │
│ │  • ProjectId (unique identifier)                                            │ │
│ │  • ProductionId (parent production)                                         │ │
│ │  • CooperateId (owning corporate)                                           │ │
│ │  • projectName, description                                                 │ │
│ │  • startDate, endDate                                                       │ │
│ │  • budget, currency                                                         │ │
│ │  • status (PLANNING/ACTIVE/COMPLETED)                                       │ │
│ │  • assignedStaff (JSON array)                                               │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 3: STAFF ASSIGNMENT & PERMISSIONS                                        │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Staff Selection ──▶ Role Assignment ──▶ Permission Setup ──▶ Training ──▶  │ │
│ │        │                   │                  │                  │      │   │ │
│ │  • Available Staff    • Project Role    • Booking Limits    • System   • Access│ │
│ │  • Skill Matching     • Responsibility  • Budget Access     • Training  • Granted│ │
│ │  • Availability       • Authority       • Approval Level    • Project   •      │ │
│ │  • Experience         • Reporting       • Geographic Scope  • Specific  •      │ │
│ │  • Location           • Timeline        • Service Types     • Knowledge •      │ │
│ │                                                                             │ │
│ │  Staff Permissions Matrix:                                                  │ │
│ │  • LEAD: Full project booking authority                                     │ │
│ │  • SENIOR: Limited approval needed for high-value                           │ │
│ │  • JUNIOR: All bookings require approval                                    │ │
│ │  • INTERN: View-only, assisted booking                                      │ │
│ │  • FREELANCE: Specific task-based access                                    │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 4: PROJECT EXECUTION & BOOKING MANAGEMENT                                │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Active Project ──▶ Booking Requests ──▶ Approval Flow ──▶ Execution ──▶   │ │
│ │       │                    │                  │               │         │   │ │
│ │  • Daily Operations   • Flight Needs     • Manager       • Confirmed   • Status│ │
│ │  • Schedule Changes   • Hotel Requests   • Review        • Bookings    • Updates│ │
│ │  • Budget Tracking    • Visa             • Budget Check  • Travel      • Reports│ │
│ │  • Team Communication• Applications      • Approval      • Arrangements • Analytics│ │
│ │  • Issue Resolution   • Transport        • Processing    • Coordination •      │ │
│ │                                                                             │ │
│ │  Booking Flow:                                                              │ │
│ │  1. Staff initiates booking request                                         │ │
│ │  2. System checks project budget                                            │ │
│ │  3. Manager approval (if required)                                          │ │
│ │  4. Booking execution                                                       │ │
│ │  5. Budget deduction                                                        │ │
│ │  6. Status communication                                                    │ │
│ │  7. Documentation & reporting                                               │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 5: PROJECT COMPLETION & REPORTING                                        │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Project Wrap ──▶ Final Accounting ──▶ Report Generation ──▶ Archive ──▶   │ │
│ │       │                 │                     │                │        │   │ │
│ │  • Completion      • Budget         • Executive       • Project     • Next │ │
│ │    Review          • Reconciliation • Summary         • Archive     • Project│ │
│ │  • Final           • Expense        • Financial       • Data        • Planning│ │
│ │    Bookings        • Reports        • Analysis        • Retention   •       │ │
│ │  • Outstanding     • Variance       • Lessons         • Compliance  •       │ │
│ │    Issues          • Analysis       • Learned         • Audit       •       │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## Agent Registration Workflow

### Agent Onboarding Process

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                        AGENT REGISTRATION WORKFLOW                              │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│ PHASE 1: INITIAL REGISTRATION                                                  │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Registration Form ──▶ Basic Validation ──▶ Data Storage ──▶ Confirmation   │ │
│ │         │                     │                  │              │           │ │
│ │  • Organization Details  • Format Check     • adminurbane    • Email       │ │
│ │  • Contact Person        • Required Fields  • AgentRegistra • Confirmation │ │
│ │  • Business Information  • Email Validation • tions Table   • Reference    │ │
│ │  • GST Details           • Phone Number     • Status:       • Number       │ │
│ │  • Financial Info        • Pattern Match    • PENDING       • SMS Alert    │ │
│ │                                                                             │ │
│ │  Required Information:                                                      │ │
│ │  • Organization name and address                                            │ │
│ │  • Year of incorporation                                                    │ │
│ │  • GST registration number                                                  │ │
│ │  • Contact person details                                                   │ │
│ │  • Email and phone verification                                             │ │
│ │  • Business description                                                     │ │
│ │  • Website URL (optional)                                                   │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 2: DOCUMENT SUBMISSION & VERIFICATION                                    │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Document Upload ──▶ Auto Verification ──▶ Manual Review ──▶ Status Update │ │
│ │        │                    │                   │                │          │ │
│ │  • GST Certificate     • OCR Processing    • Admin Review   • Agent        │ │
│ │  • Business License    • Data Extraction  • Document       • Notification │ │
│ │  • Address Proof       • Format Check     • Authenticity   • Status        │ │
│ │  • Identity Proof      • Quality Check    • Cross-reference• Dashboard     │ │
│ │  • Bank Details        • Compliance       • Background     • Update        │ │
│ │                                                                             │ │
│ │  Verification Checklist:                                                    │ │
│ │  ✓ GST number verification with govt. database                             │ │
│ │  ✓ Business registration validation                                         │ │
│ │  ✓ Address proof cross-verification                                         │ │
│ │  ✓ Identity document authenticity check                                     │ │
│ │  ✓ Bank account verification                                                │ │
│ │  ✓ Credit and background check                                              │ │
│ │  ✓ Reference verification                                                   │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 3: ADMIN REVIEW & APPROVAL                                               │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Admin Dashboard ──▶ Review Process ──▶ Decision Making ──▶ Account Setup   │ │
│ │        │                   │                  │                │            │ │
│ │  • Pending List      • Document       • Approve/Reject  • Credential      │ │
│ │  • Agent Profile     • Review         • Risk            • Generation      │ │
│ │  • Risk Assessment   • Financial      • Assessment      • Email           │ │
│ │  • Verification      • Check          • Comments        • Notification    │ │
│ │    Status            • Background     • Decision        • Database        │ │
│ │                      • Check          • Recording       • Transfer        │ │
│ │                                                                             │ │
│ │  Admin Decision Process:                                                    │ │
│ │  1. Document completeness check                                             │ │
│ │  2. Authenticity verification                                               │ │
│ │  3. Financial stability assessment                                          │ │
│ │  4. Business reputation check                                               │ │
│ │  5. Compliance with regulatory requirements                                 │ │
│ │  6. Risk category assignment                                                │ │
│ │  7. Final approval/rejection decision                                       │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 4: ACCOUNT ACTIVATION & TRAINING                                         │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Approval Action ──▶ Account Creation ──▶ Initial Setup ──▶ Training ──▶   │ │
│ │        │                    │                  │              │         │   │ │
│ │  • Status Update      • agenturbane       • Login          • Platform   • Go│ │
│ │  • Email              • Agents Table      • Credentials    • Tour        • Live│ │
│ │    Notification       • Data Transfer     • Initial        • Tutorial    •    │ │
│ │  • Credential         • Unique Key        • Amount         • Support     •    │ │
│ │    Generation         • Generation        • Dashboard      • Resources   •    │ │
│ │                                           • Setup          • Training    •    │ │
│ │                                                                             │ │
│ │  Account Setup Includes:                                                    │ │
│ │  • Unique agent identifier generation                                       │ │
│ │  • Login credentials creation                                               │ │
│ │  • Initial account balance setup                                            │ │
│ │  • Permission configuration                                                 │ │
│ │  • Dashboard customization                                                  │ │
│ │  • API access key generation                                                │ │
│ │  • Training resource access                                                 │ │
│ │  • Support channel setup                                                    │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 5: ONGOING MANAGEMENT & SUPPORT                                          │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Active Agent ──▶ Performance Monitor ──▶ Support & Growth ──▶ Renewal     │ │
│ │       │                │                      │                    │        │ │
│ │  • Daily         • Booking Volume        • Help Desk         • Annual     │ │
│ │    Operations    • Revenue Tracking      • Training Updates  • Review     │ │
│ │  • Customer      • Customer Satisfaction • Business         • Contract    │ │
│ │    Service       • Compliance            • Development       • Renewal    │ │
│ │  • Platform      • Issue Resolution      • New Features      • Terms      │ │
│ │    Usage         • Performance Metrics   • Expansion Support • Update     │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## Payment Processing Workflow

### Comprehensive Payment Flow

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                        PAYMENT PROCESSING WORKFLOW                              │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│ PHASE 1: PAYMENT INITIATION                                                    │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Booking Complete ──▶ Payment Summary ──▶ Gateway Selection ──▶ Security    │ │
│ │        │                     │                   │                  │       │ │
│ │  • Service Selection    • Cost          • Razorpay        • Fraud      │ │
│ │  • Traveler Details     • Breakdown     • Credit Card     • Detection   │ │
│ │  • Final Pricing        • Tax Details   • Debit Card      • Risk        │ │
│ │  • Terms Acceptance     • Total Amount  • Net Banking     • Assessment  │ │
│ │                         • Currency      • UPI             • 3DS         │ │
│ │                                         • Wallet          • Verification│ │
│ │                                                                             │ │
│ │  Payment Amount Calculation:                                                │ │
│ │  Base Price + Agent Markup + Service Tax + GST = Total                      │ │
│ │  • Real-time currency conversion                                            │ │
│ │  • Multi-currency support                                                   │ │
│ │  • Dynamic pricing updates                                                  │ │
│ │  • Promotional discount application                                         │ │
│ │  • Corporate rate application (if applicable)                               │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 2: SECURE PAYMENT PROCESSING                                             │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Payment Gateway ──▶ Transaction Processing ──▶ Bank Processing ──▶ Result │ │
│ │        │                       │                         │             │    │ │
│ │  • Razorpay           • Encryption           • Bank Network    • Success   │ │
│ │  • Secure Form        • Tokenization        • Authorization   • Failure   │ │
│ │  • SSL/TLS            • PCI Compliance      • Fund Transfer   • Pending   │ │
│ │  • Input Validation   • Real-time          • Response Code   • Timeout   │ │
│ │                       • Processing          • Status Update  • Error     │ │
│ │                                                                             │ │
│ │  Security Measures:                                                         │ │
│ │  • PCI DSS compliance for card data                                         │ │
│ │  • 256-bit SSL encryption for data transmission                             │ │
│ │  • Tokenization of sensitive payment data                                   │ │
│ │  • Two-factor authentication for high-value transactions                    │ │
│ │  • Real-time fraud detection and prevention                                 │ │
│ │  • IP geolocation and device fingerprinting                                 │ │
│ │  • Transaction velocity and pattern monitoring                              │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 3: TRANSACTION VALIDATION & CONFIRMATION                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Gateway Response ──▶ Validation ──▶ Booking Confirmation ──▶ Notification │ │
│ │        │                  │              │                        │         │ │
│ │  • Transaction ID    • Amount Match   • Status Update        • Email      │ │
│ │  • Status Code       • Hash          • PNR Generation       • SMS        │ │
│ │  • Bank Reference    • Verification  • Ticket Issue         • Push       │ │
│ │  • Timestamp         • Duplicate     • Database Update      • Dashboard  │ │
│ │  • Response Data     • Check         • Receipt Generation   • Analytics  │ │
│ │                                                                             │ │
│ │  Database Updates on Success:                                               │ │
│ │  1. FlightBooking.Status = 'CONFIRMED'                                      │ │
│ │  2. Payment table entry with transaction details                            │ │
│ │  3. SearchRequest.bookingStatus = 'PAID'                                    │ │
│ │  4. Agent account balance update (if applicable)                            │ │
│ │  5. Commission calculation and recording                                     │ │
│ │  6. Invoice generation                                                      │ │
│ │  7. Audit trail entry                                                       │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 4: POST-PAYMENT PROCESSING                                               │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Confirmation ──▶ Service Delivery ──▶ Receipt & Docs ──▶ Customer Service │ │
│ │       │                │                      │                   │         │ │
│ │  • Booking        • API Calls          • E-ticket         • Support      │ │
│ │    Confirmed      • External           • Itinerary        • Helpdesk     │ │
│ │  • PNR            • Services           • Invoice          • Queries      │ │
│ │    Generated      • Hotel              • Receipt          • Changes      │ │
│ │  • Status         • Confirmation       • SMS/Email        • Cancellation │ │
│ │    Update         • Visa Processing    • PDF Documents    • Refunds      │ │
│ │                                                                             │ │
│ │  Service Integration:                                                       │ │
│ │  • Flight booking confirmation with airline                                 │ │
│ │  • Hotel reservation confirmation                                           │ │
│ │  • Visa application submission                                              │ │
│ │  • Travel insurance activation                                              │ │
│ │  • Additional services booking                                              │ │
│ │  • Customer communication and documentation                                 │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 5: RECONCILIATION & REPORTING                                            │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Daily Reconciliation ──▶ Financial Reports ──▶ Settlement ──▶ Compliance  │ │
│ │          │                       │                   │             │        │ │
│ │  • Transaction         • Revenue Reports    • Bank         • Tax        │ │
│ │    Matching            • Commission         • Settlement   • Reporting   │ │
│ │  • Gateway             • Agent Earnings     • Gateway      • Audit       │ │
│ │    Settlement          • Corporate          • Fees         • Trail       │ │
│ │  • Bank                • Reporting          • Processing   • Compliance  │ │
│ │    Statements          • Executive          • Automated    • Check       │ │
│ │                        • Dashboard          • Reconciliation             │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## Document Management Workflow

### Secure Document Handling Process

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                       DOCUMENT MANAGEMENT WORKFLOW                              │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│ PHASE 1: DOCUMENT UPLOAD & PROCESSING                                          │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  File Selection ──▶ Client Validation ──▶ Upload Process ──▶ Server Process │ │
│ │        │                   │                    │                │          │ │
│ │  • File Browser      • File Type        • Progress      • Receive File │ │
│ │  • Drag & Drop       • Size Limit       • Chunks        • Validation   │ │
│ │  • Camera Capture    • Format Check     • Resume        • Quarantine   │ │
│ │  • Multiple Files    • Extension        • Error         • Virus        │ │
│ │                      • Validation       • Handling      • Scan         │ │
│ │                                                                             │ │
│ │  File Type Support:                                                         │ │
│ │  • Images: JPEG, PNG, WebP (max 10MB)                                       │ │
│ │  • Documents: PDF (max 25MB)                                                │ │
│ │  • Scans: High-resolution passport/ID scans                                 │ │
│ │  • Batch uploads: Multiple files simultaneously                             │ │
│ │  • Auto-compression: Optimize file size without quality loss               │ │
│ │  • Format conversion: Auto-convert to standardized formats                  │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 2: SECURITY & ENCRYPTION                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Security Scan ──▶ Encryption ──▶ Secure Storage ──▶ Access Control ──▶   │ │
│ │       │               │              │                     │           │   │ │
│ │  • Virus Check    • AES-256      • File System       • Role-based    • Audit│ │
│ │  • Malware        • Unique IV    • ~/Documents/      • Permissions    • Log │ │
│ │  • Detection      • Per File     • uploads/          • User Context   • Trail│ │
│ │  • Content        • Key          • Encrypted         • Agent/Staff    • Access│ │
│ │  • Analysis       • Management   • Names             • Corporate      • Track│ │
│ │                                                                             │ │
│ │  Encryption Implementation:                                                 │ │
│ │  • Individual encryption key per document                                   │ │
│ │  • Initialization Vector (IV) uniquely generated                            │ │
│ │  • Key derivation from master key + document metadata                       │ │
│ │  • Encrypted filename obfuscation                                           │ │
│ │  • Secure key storage separate from document storage                        │ │
│ │  • Regular key rotation policy                                              │ │
│ │  • Zero-knowledge encryption approach                                       │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 3: DOCUMENT PROCESSING & ANALYSIS                                        │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  OCR Processing ──▶ Data Extraction ──▶ Validation ──▶ Quality Check ──▶   │ │
│ │        │                   │                │               │           │   │ │
│ │  • Text           • Passport Info     • Format       • Readability   • Auto │ │
│ │    Recognition    • Personal Data     • Accuracy     • Completeness  • Tags │ │
│ │  • Image          • Document Type     • Cross-check  • Resolution    • Meta │ │
│ │    Enhancement    • Expiry Dates      • Validation   • Clarity       • Data │ │
│ │  • Pattern        • Issue Details     • Rules        • Standards     • Store │ │
│ │    Matching       • Signatures        • Engine       • Compliance    •      │ │
│ │                                                                             │ │
│ │  Automated Validations:                                                     │ │
│ │  • Document authenticity check                                              │ │
│ │  • Expiry date validation                                                   │ │
│ │  • Personal information consistency                                         │ │
│ │  • Photo quality and specification compliance                               │ │
│ │  • Required field completeness                                              │ │
│ │  • Signature and stamp verification                                         │ │
│ │  • Cross-reference with previous submissions                                │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 4: INTEGRATION & WORKFLOW                                                │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Document Ready ──▶ Link to Booking ──▶ Status Update ──▶ Workflow Trigger │ │
│ │        │                   │                   │                  │         │ │
│ │  • Processing       • Database Link     • Progress       • Next Step │ │
│ │    Complete         • Reference ID      • Update         • Trigger   │ │
│ │  • Quality          • Booking Type      • Notification   • Process   │ │
│ │    Approved         • Traveler Link     • Dashboard      • Continue  │ │
│ │  • Metadata         • Status Update     • User Alert     • Workflow  │ │
│ │    Generated        • Timestamp         • History Log    • Advance   │ │
│ │                                                                             │ │
│ │  Integration Points:                                                        │ │
│ │  • FlightBooking ←→ FlightTravelers ←→ Documents                             │ │
│ │  • VisaBookings ←→ VisaTravellers ←→ Documents                               │ │
│ │  • HotelsBookings ←→ HotelsUsers ←→ Documents                                │ │
│ │  • SearchRequest ←→ UploadImageDocumentUrl                                   │ │
│ │  • Workflow automation triggers                                             │ │
│ │  • External service notifications                                           │ │
│ │  • Compliance and audit trail updates                                       │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 5: RETRIEVAL & LIFECYCLE MANAGEMENT                                      │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Access Request ──▶ Authorization ──▶ Decrypt & Serve ──▶ Usage Tracking   │ │
│ │        │                  │               │                      │          │ │
│ │  • User Request     • Permission     • Real-time        • Access Log │ │
│ │  • System Request   • Check          • Decryption       • Download   │ │
│ │  • API Request      • Role           • Stream/Download   • Trace      │ │
│ │  • External Need    • Validation     • Watermarking     • Audit      │ │
│ │                     • Context        • Time-limited     • Retention  │ │
│ │                                      • Access           • Policy     │ │
│ │                                                                             │ │
│ │  Lifecycle Management:                                                      │ │
│ │  • Automatic deletion after booking completion + retention period          │ │
│ │  • Regular backup to secure cold storage                                    │ │
│ │  • Compliance with data protection regulations                              │ │
│ │  • Audit trail maintenance for legal compliance                             │ │
│ │  • Document version control and history                                     │ │
│ │  • Secure destruction after legal retention period                          │ │
│ │  • Data anonymization for analytics purposes                                │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## External API Integration Workflows

### Travelport UAPI Integration Flow

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                      TRAVELPORT UAPI INTEGRATION WORKFLOW                       │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│ PHASE 1: AUTHENTICATION & SESSION MANAGEMENT                                   │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Token Request ──▶ OAuth Flow ──▶ Token Storage ──▶ Session Management      │ │
│ │       │               │              │                     │                │ │
│ │  • Client ID      • Grant Type    • Memory Cache     • Expiry Monitor  │ │
│ │  • Client Secret  • Username      • Database Store   • Refresh Logic   │ │
│ │  • Credentials    • Password      • Encrypted        • Error Recovery  │ │
│ │  • Scope          • Authorization • Secure Storage   • Retry Mechanism│ │
│ │                                                                             │ │
│ │  Authentication Configuration:                                              │ │
│ │  • TRAVELPORT_USERNAME: API username                                        │ │
│ │  • TRAVELPORT_PASSWORD: API password                                        │ │
│ │  • TRAVELPORT_APP_KEY: Application key                                      │ │
│ │  • TRAVELPORT_APP_SECRET: Application secret                                │ │
│ │  • TRAVELPORT_ACCESS_GROUP: Access group ID                                 │ │
│ │  • TRAVELPORT_PCC: Pseudo City Code                                         │ │
│ │  • Token expiration handling (typically 30 minutes)                         │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 2: FLIGHT SEARCH INTEGRATION                                             │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Search Request ──▶ XML Generation ──▶ SOAP Call ──▶ Response Processing    │ │
│ │        │                  │               │                │                │ │
│ │  • Search Params    • LowFareSearch   • HTTP POST    • XML Parser     │ │
│ │  • Route Details    • XML Template    • SOAP         • Data          │ │
│ │  • Date/Time        • Passenger       • Envelope     • Extraction    │ │
│ │  • Preferences      • Types           • Headers      • Validation    │ │
│ │  • Filters          • Validation      • Timeout      • Transform     │ │
│ │                                       • Handling     • Cache         │ │
│ │                                                                             │ │
│ │  XML Request Structure:                                                     │ │
│ │  ```xml                                                                     │ │
│ │  <soap:Envelope>                                                            │ │
│ │    <soap:Body>                                                              │ │
│ │      <air:LowFareSearchReq>                                                 │ │
│ │        <air:SearchAirLeg>                                                   │ │
│ │          <air:SearchOrigin>                                                 │ │
│ │          <air:SearchDestination>                                            │ │
│ │          <air:SearchDepTime>                                                │ │
│ │        </air:SearchAirLeg>                                                  │ │
│ │        <air:SearchPassenger>                                                │ │
│ │      </air:LowFareSearchReq>                                                │ │
│ │    </soap:Body>                                                             │ │
│ │  </soap:Envelope>                                                           │ │
│ │  ```                                                                        │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 3: BOOKING & RESERVATION FLOW                                            │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Create Reservation ──▶ Add Passengers ──▶ Price Verification ──▶ Confirm  │ │
│ │         │                     │                   │                  │      │ │
│ │  • Universal Record    • Traveler Info     • Fare Rules     • PNR    │ │
│ │  • Air Segments        • Personal Data     • Price Check    • Confirm │ │
│ │  • Pricing Info        • Documents         • Tax Validation • Ticket  │ │
│ │  • Fare Rules          • Special Requests  • Currency       • Issue   │ │
│ │  • Booking Codes       • Seat Preferences  • Conversion     • Delivery│ │
│ │                                                                             │ │
│ │  Reservation Workflow:                                                      │ │
│ │  1. Create Universal Record with selected flights                           │ │
│ │  2. Add booking traveler information                                        │ │
│ │  3. Associate air segments with travelers                                   │ │
│ │  4. Apply air pricing information                                           │ │
│ │  5. Add optional services (seats, meals, baggage)                           │ │
│ │  6. Verify total pricing and fare rules                                     │ │
│ │  7. Confirm reservation and get PNR                                         │ │
│ │  8. Issue tickets if payment confirmed                                      │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 4: ERROR HANDLING & RESILIENCE                                           │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Error Detection ──▶ Retry Logic ──▶ Fallback Handling ──▶ User Notification│ │
│ │        │                │               │                      │             │ │
│ │  • API Timeouts     • Exponential   • Alternative      • Error Message │ │
│ │  • Rate Limits      • Backoff       • Providers        • Status        │ │
│ │  • Network Issues   • Circuit       • Cached Data      • Updates       │ │
│ │  • Service Errors   • Breaker       • Manual          • Recovery       │ │
│ │  • Data Validation  • Queue         • Intervention     • Options       │ │
│ │                                                                             │ │
│ │  Error Handling Strategies:                                                 │ │
│ │  • Automatic retry with exponential backoff                                 │ │
│ │  • Circuit breaker pattern for service protection                           │ │
│ │  • Graceful degradation with cached data                                    │ │
│ │  • Alternative provider failover                                            │ │
│ │  • User-friendly error messages                                             │ │
│ │  • Admin notification for critical failures                                 │ │
│ │  • Comprehensive logging and monitoring                                     │ │
│ │  • Transaction rollback mechanisms                                          │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ PHASE 5: DATA SYNCHRONIZATION & CACHING                                        │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                                                                             │ │
│ │  Cache Management ──▶ Data Updates ──▶ Sync Verification ──▶ Performance   │ │
│ │        │                   │               │                     │          │ │
│ │  • Flight Results     • Real-time      • Consistency      • Response   │ │
│ │  • Pricing Data       • Updates        • Checks           • Times      │ │
│ │  • Availability       • Inventory      • Data             • Optimize   │ │
│ │  • Fare Rules         • Changes        • Validation       • Caching    │ │
│ │  • Airport/Airline    • Schedule       • Error            • Strategy   │ │
│ │    Data               • Modifications  • Detection        • Monitor    │ │
│ │                                                                             │ │
│ │  Caching Strategy:                                                          │ │
│ │  • Flight search results: 30 minutes                                        │ │
│ │  • Airport/airline data: 24 hours                                           │ │
│ │  • Fare rules and restrictions: 6 hours                                     │ │
│ │  • Equipment and aircraft data: 7 days                                      │ │
│ │  • Country and city information: 30 days                                    │ │
│ │  • Cache invalidation on data updates                                       │ │
│ │  • Redis/Memory cache for high-frequency data                               │ │
│ │  • Database cache for persistent reference data                             │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────┘
```

This comprehensive workflow documentation provides detailed insights into all major business processes in the Urbane Agent platform, including step-by-step flows, decision points, data transformations, and integration patterns.