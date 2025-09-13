# Urbane Agent Platform - Comprehensive Architecture Documentation

## Table of Contents
1. [System Overview](#system-overview)
2. [High-Level Architecture](#high-level-architecture)
3. [Database Architecture](#database-architecture)
4. [Component Architecture](#component-architecture)
5. [API Architecture](#api-architecture)
6. [Security Architecture](#security-architecture)
7. [Data Flow Diagrams](#data-flow-diagrams)
8. [Deployment Architecture](#deployment-architecture)

## System Overview

Urbane Agent is a comprehensive B2B travel booking platform designed for travel agents and corporate clients. The system handles multiple booking types (flights, hotels, visas) with complex pricing, markup management, and external API integrations.

### Core Business Domain
- **B2B Travel Marketplace**: Agents book on behalf of clients
- **Multi-Service Platform**: Flights, Hotels, Visas, Corporate Travel
- **Pricing & Markup Management**: Dynamic pricing with agent markups
- **External Integration Heavy**: Travelport, Payment Gateways, Hotel APIs

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           URBANE AGENT PLATFORM                                 │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐           │
│  │   Agent Portal  │    │ Corporate Portal│    │   User Portal   │           │
│  │   (React/Vite)  │    │   (React/Vite)  │    │  (React/Vite)   │           │
│  │   Port: 5445    │    │   Port: 5445    │    │   Port: 5445    │           │
│  └─────────┬───────┘    └─────────┬───────┘    └─────────┬───────┘           │
│            │                      │                      │                   │
│            └──────────────────────┼──────────────────────┘                   │
│                                   │                                          │
├───────────────────────────────────┼──────────────────────────────────────────┤
│                                   │                                          │
│  ┌─────────────────────────────────▼──────────────────────────────────────┐   │
│  │                    API GATEWAY / LOAD BALANCER                        │   │
│  │                         (Express.js)                                  │   │
│  │                         Port: 3000                                    │   │
│  └─────────────────────────────────┬──────────────────────────────────────┘   │
│                                    │                                          │
│  ┌─────────────────────────────────▼──────────────────────────────────────┐   │
│  │                       BACKEND SERVICES                                 │   │
│  │                                                                        │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐   │   │
│  │  │   Agent     │  │  Corporate  │  │   Flight    │  │   Hotel     │   │   │
│  │  │  Service    │  │   Service   │  │  Service    │  │  Service    │   │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘   │   │
│  │                                                                        │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐   │   │
│  │  │    Visa     │  │   Payment   │  │ File Upload │  │   Auth      │   │   │
│  │  │   Service   │  │   Service   │  │  Service    │  │  Service    │   │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘   │   │
│  └────────────────────────────────────────────────────────────────────────┘   │
│                                    │                                          │
├───────────────────────────────────┼──────────────────────────────────────────┤
│                                   │                                          │
│  ┌─────────────────┐              │              ┌─────────────────┐        │
│  │  Admin Database │              │              │ Agent Database  │        │
│  │  (adminurbane)  │              │              │ (agenturbane)   │        │
│  │     MySQL       │              │              │     MySQL       │        │
│  └─────────────────┘              │              └─────────────────┘        │
│                                   │                                          │
├───────────────────────────────────┼──────────────────────────────────────────┤
│                                   │                                          │
│  ┌─────────────────────────────────▼──────────────────────────────────────┐   │
│  │                     EXTERNAL INTEGRATIONS                             │   │
│  │                                                                        │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐   │   │
│  │  │ Travelport  │  │   Hotel     │  │   Razorpay  │  │    SMS      │   │   │
│  │  │    UAPI     │  │    APIs     │  │   Gateway   │  │   Gateway   │   │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘   │   │
│  └────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## Database Architecture

### Dual Database Strategy

The system employs a dual-database architecture to separate concerns:

#### Admin Database (adminurbane)
- **Purpose**: Configuration, master data, agent registrations
- **Tables**:
  - Agent registrations and approvals
  - Visa configuration (countries, types, fees)
  - System configuration
  - Reference data

#### Agent Database (agenturbane)  
- **Purpose**: Transactional data, bookings, operational data
- **Tables**:
  - Active agents and staff
  - All booking records (flights, hotels, visas)
  - Search requests and pricing
  - User data and documents

### Database Schema Overview

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                            DATABASE ARCHITECTURE                                 │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│ ┌─────────────────────────────────┐     ┌─────────────────────────────────┐   │
│ │         ADMIN DATABASE          │     │         AGENT DATABASE          │   │
│ │        (adminurbane)            │     │        (agenturbane)            │   │
│ │                                 │     │                                 │   │
│ │ ┌─────────────────────────────┐ │     │ ┌─────────────────────────────┐ │   │
│ │ │     Agent Management        │ │     │ │      Active Operations      │ │   │
│ │ │                             │ │     │ │                             │ │   │
│ │ │ • AgentRegistrations        │ │     │ │ • Agents                    │ │   │
│ │ │ • Approval Workflow         │ │     │ │ • Staff                     │ │   │
│ │ │ • Admin Users               │ │     │ │ • Cooperate                 │ │   │
│ │ └─────────────────────────────┘ │     │ └─────────────────────────────┘ │   │
│ │                                 │     │                                 │   │
│ │ ┌─────────────────────────────┐ │     │ ┌─────────────────────────────┐ │   │
│ │ │    Configuration Data       │ │     │ │    Booking Operations       │ │   │
│ │ │                             │ │     │ │                             │ │   │
│ │ │ • VisaCountries             │ │     │ │ • SearchRequest             │ │   │
│ │ │ • VisaTypes                 │ │     │ │ • FlightBooking             │ │   │
│ │ │ • VisaFees                  │ │     │ │ • FlightTravelers           │ │   │
│ │ │ • Countries                 │ │     │ │ • HotelsBookings            │ │   │
│ │ │ • Cities                    │ │     │ │ • VisaBookings              │ │   │
│ │ │ • Airports                  │ │     │ │ • VisaTravellers            │ │   │
│ │ └─────────────────────────────┘ │     │ └─────────────────────────────┘ │   │
│ │                                 │     │                                 │   │
│ └─────────────────────────────────┘     │ ┌─────────────────────────────┐ │   │
│                                         │ │     Flight Specifics        │ │   │
│                                         │ │                             │ │   │
│                                         │ │ • AirSegment                │ │   │
│                                         │ │ • AirPricingInfo            │ │   │
│                                         │ │ • OptionalServices          │ │   │
│                                         │ │ • SectorDetails             │ │   │
│                                         │ │ • SSRs                      │ │   │
│                                         │ │ • Tickets                   │ │   │
│                                         │ └─────────────────────────────┘ │   │
│                                         └─────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### Key Entity Relationships

```
SearchRequest (1) ──────────── (N) FlightBooking
     │                              │
     │                              │
     ├── searchRequestId            ├── agentId
     ├── locatorCodes               ├── staffId  
     ├── gdsLocatorCodes           ├── ProjectId
     └── bookingStatus              └── ProductionId
                                    
FlightBooking (1) ──────────── (N) FlightTravelers
     │                              │
     └── flightBookingId            └── flightBookingId

Agent (1) ──────────────────── (N) FlightBooking
     │                              │
     ├── agentId                    └── agentId
     ├── agentUniqueKey
     └── isApproved

Cooperate (1) ─────────────── (N) Staff (N) ─────────── (N) FlightBooking
     │                           │                            │
     ├── CooperateId             ├── StaffId                  └── staffId
     └── username                └── staffUniqueKey
```

## Component Architecture

### Frontend Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                          FRONTEND ARCHITECTURE                                  │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                              APP ROUTER                                     │ │
│ │                           (React Router v7)                                │ │
│ │                                                                             │ │
│ │  Public Routes         Protected Routes           Corporate Routes          │ │
│ │  │                     │                          │                        │ │
│ │  ├── Landing Page      ├── Agent Dashboard        ├── Corporate Login      │ │
│ │  └── Agent Login       ├── Flight Booking         ├── Production Mgmt     │ │
│ │                        ├── Hotel Booking          ├── Project Mgmt        │ │
│ │                        ├── Visa Application       └── Staff Bookings      │ │
│ │                        └── User Booking Flow                              │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                       │                                         │
│ ┌─────────────────────────────────────┼─────────────────────────────────────┐   │
│ │                      LAYOUT SYSTEM  │                                     │   │
│ │                                     │                                     │   │
│ │  ┌─────────────────┐ ┌──────────────▼──┐ ┌─────────────────────────────┐  │   │
│ │  │  DefaultLayout  │ │   UserLayout    │ │     CooperateLayout         │  │   │
│ │  │                 │ │                 │ │                             │  │   │
│ │  │ • Header        │ │ • Simplified    │ │ • Corporate Header          │  │   │
│ │  │ • Sidebar       │ │   Header        │ │ • Corporate Sidebar         │  │   │
│ │  │ • Agent Menu    │ │ • No Sidebar    │ │ • Project Navigation        │  │   │
│ │  │ • Full Features │ │ • Booking Flow  │ │ • Staff Management          │  │   │
│ │  └─────────────────┘ └─────────────────┘ └─────────────────────────────┘  │   │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                       │                                         │
│ ┌─────────────────────────────────────┼─────────────────────────────────────┐   │
│ │                   MODULE STRUCTURE  │                                     │   │
│ │                                     │                                     │   │
│ │  ┌─────────────┐  ┌─────────────────▼┐  ┌─────────────┐  ┌─────────────┐ │   │
│ │  │   Flights   │  │     Hotels      │  │    Visa     │  │ Corporate   │ │   │
│ │  │             │  │                 │  │             │  │   Panel     │ │   │
│ │  │ • Search    │  │ • Search        │  │ • Country   │  │ • Login     │ │   │
│ │  │ • Results   │  │ • Results       │  │   Selection │  │ • Projects  │ │   │
│ │  │ • Booking   │  │ • Details       │  │ • Application│  │ • Bookings │ │   │
│ │  │ • Travelers │  │ • Booking       │  │ • Documents │  │ • Import    │ │   │
│ │  │ • Payment   │  │ • Confirmation  │  │ • Status    │  │   PNR       │ │   │
│ │  └─────────────┘  └─────────────────┘  └─────────────┘  └─────────────┘ │   │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                       │                                         │
│ ┌─────────────────────────────────────┼─────────────────────────────────────┐   │
│ │               SHARED COMPONENTS     │                                     │   │
│ │                                     │                                     │   │
│ │  ┌─────────────┐  ┌─────────────────▼┐  ┌─────────────┐  ┌─────────────┐ │   │
│ │  │PrivateRoute │  │    Loaders      │  │   Modals    │  │   Forms     │ │   │
│ │  │             │  │                 │  │             │  │             │ │   │
│ │  │ • Auth      │  │ • Page Loader   │  │ • Booking   │  │ • Search    │ │   │
│ │  │   Check     │  │ • Component     │  │   Confirm   │  │ • Traveler  │ │   │
│ │  │ • Role      │  │   Loader        │  │ • Payment   │  │ • Payment   │ │   │
│ │  │   Validation│  │ • API Loading   │  │ • Document  │  │ • Document  │ │   │
│ │  └─────────────┘  └─────────────────┘  └─────────────┘  └─────────────┘ │   │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### Backend Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           BACKEND ARCHITECTURE                                  │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                            EXPRESS.JS SERVER                                │ │
│ │                              (app.js)                                       │ │
│ │                                                                             │ │
│ │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐   │ │
│ │  │    CORS     │ │ Body Parser │ │   Cookie    │ │    File Upload      │   │ │
│ │  │ Middleware  │ │  Middleware │ │   Parser    │ │    (Multer)         │   │ │
│ │  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────────────┘   │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                       │                                         │
│ ┌─────────────────────────────────────┼─────────────────────────────────────┐   │
│ │                      ROUTE LAYER    │                                     │   │
│ │                                     │                                     │   │
│ │  ┌─────────────────┐ ┌──────────────▼──┐ ┌─────────────────────────────┐  │   │
│ │  │  Agent Routes   │ │ Corporate Routes│ │    Service Routes           │  │   │
│ │  │                 │ │                 │ │                             │  │   │
│ │  │ /api/agents/    │ │ /api/corporate/ │ │ /api/ (flights)             │  │   │
│ │  │ • register      │ │ • login         │ │ /api/ (hotels)              │  │   │
│ │  │ • login         │ │ • productions   │ │ /api/ (visas)               │  │   │
│ │  │ • profile       │ │ • projects      │ │ /api/ (galileo)             │  │   │
│ │  │ • amount        │ │ • bookings      │ │ /api/upload                 │  │   │
│ │  └─────────────────┘ └─────────────────┘ └─────────────────────────────┘  │   │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                       │                                         │
│ ┌─────────────────────────────────────┼─────────────────────────────────────┐   │
│ │                 CONTROLLER LAYER    │                                     │   │
│ │                                     │                                     │   │
│ │  ┌─────────────────┐ ┌──────────────▼──┐ ┌─────────────────────────────┐  │   │
│ │  │AgentController  │ │CooperateController│ │  Service Controllers      │  │   │
│ │  │                 │ │                 │ │                             │  │   │
│ │  │ • Authentication│ │ • Staff Mgmt    │ │ • FlightController          │  │   │
│ │  │ • Profile Mgmt  │ │ • Project Mgmt  │ │ • HotelController           │  │   │
│ │  │ • Amount Mgmt   │ │ • Production Mgmt│ │ • VisaController           │  │   │
│ │  └─────────────────┘ └─────────────────┘ └─────────────────────────────┘  │   │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                       │                                         │
│ ┌─────────────────────────────────────┼─────────────────────────────────────┐   │
│ │                   MODEL LAYER       │                                     │   │
│ │                   (Sequelize ORM)   │                                     │   │
│ │                                     │                                     │   │
│ │  ┌─────────────────┐ ┌──────────────▼──┐ ┌─────────────────────────────┐  │   │
│ │  │   User Models   │ │ Booking Models  │ │    Support Models           │  │   │
│ │  │                 │ │                 │ │                             │  │   │
│ │  │ • Agents        │ │ • SearchRequest │ │ • Countries                 │  │   │
│ │  │ • Staff         │ │ • FlightBooking │ │ • Cities                    │  │   │
│ │  │ • Cooperate     │ │ • FlightTravelers│ │ • Airports                 │  │   │
│ │  │ • Productions   │ │ • HotelsBookings │ │ • Equipment                │  │   │
│ │  │ • Projects      │ │ • VisaBookings   │ │ • VisaCountries            │  │   │
│ │  └─────────────────┘ └─────────────────┘ └─────────────────────────────┘  │   │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## API Architecture

### RESTful API Design

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              API ARCHITECTURE                                   │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                             API GATEWAY                                     │ │
│ │                          (Express Router)                                  │ │
│ │                                                                             │ │
│ │  Base URL: http://localhost:3000                                            │ │
│ │  CORS: Multiple origins supported                                           │ │
│ │  Body Limit: 50MB                                                           │ │
│ │  File Upload: ~/Documents/uploads                                           │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                       │                                         │
│ ┌─────────────────────────────────────┼─────────────────────────────────────┐   │
│ │                    ROUTE GROUPS     │                                     │   │
│ │                                     │                                     │   │
│ │  ┌─────────────────┐ ┌──────────────▼──┐ ┌─────────────────────────────┐  │   │
│ │  │ /api/agents/    │ │/api/corporate/  │ │       /api/                 │  │   │
│ │  │                 │ │                 │ │                             │  │   │
│ │  │ POST register   │ │ POST login      │ │ GET  /airports              │  │   │
│ │  │ POST login      │ │ GET  productions│ │ GET  /airportscity          │  │   │
│ │  │ GET  profile    │ │ GET  projects   │ │ GET  /country               │  │   │
│ │  │ PUT  profile/:id│ │ POST createProj │ │ GET  /equipment             │  │   │
│ │  │ POST amount     │ │ PUT  projects/:id│ │ POST /flight-search         │  │   │
│ │  │ GET  amount/:id │ │ DEL  projects/:id│ │ POST /flight-booking        │  │   │
│ │  └─────────────────┘ └─────────────────┘ └─────────────────────────────┘  │   │
│ │                                                                             │ │
│ │  ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────────────────┐  │   │
│ │  │ /api/hotels/    │ │   /api/visa/    │ │    /api/upload/             │  │   │
│ │  │                 │ │                 │ │                             │  │   │
│ │  │ POST search     │ │ GET  countries  │ │ POST upload (images)        │  │   │
│ │  │ GET  details    │ │ GET  types      │ │ POST upload-pdf             │  │   │
│ │  │ POST booking    │ │ GET  fees       │ │ GET  uploads/:filename      │  │   │
│ │  │ GET  booking/:id│ │ POST application│ │                             │  │   │
│ │  └─────────────────┘ └─────────────────┘ └─────────────────────────────┘  │   │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                       │                                         │
│ ┌─────────────────────────────────────┼─────────────────────────────────────┐   │
│ │               EXTERNAL APIS         │                                     │   │
│ │                                     │                                     │   │
│ │  ┌─────────────────┐ ┌──────────────▼──┐ ┌─────────────────────────────┐  │   │
│ │  │ Travelport UAPI │ │   Hotel APIs    │ │       Payment APIs          │  │   │
│ │  │                 │ │                 │ │                             │  │   │
│ │  │ /exchange/      │ │ Booking.com API │ │ Razorpay Integration        │  │   │
│ │  │ authenticate    │ │ Expedia API     │ │                             │  │   │
│ │  │ /eligibility/:id│ │ Other Suppliers │ │ POST /payment/create        │  │   │
│ │  │ /flight-search  │ │                 │ │ POST /payment/verify        │  │   │
│ │  │ /flight-book    │ │                 │ │ POST /payment/refund        │  │   │
│ │  └─────────────────┘ └─────────────────┘ └─────────────────────────────┘  │   │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### API Authentication Flow

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                          AUTHENTICATION ARCHITECTURE                            │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                           ROLE-BASED ACCESS                                 │ │
│ │                                                                             │ │
│ │  ┌─────────────┐    ┌─────────────┐    ┌─────────────────────────────────┐ │ │
│ │  │   AGENTS    │    │    STAFF    │    │           CORPORATE             │ │ │
│ │  │             │    │             │    │                                 │ │ │
│ │  │ Login Flow: │    │ Login Flow: │    │ Login Flow:                     │ │ │
│ │  │ POST /login │    │ Inherit     │    │ POST /corporate/login           │ │ │
│ │  │ ↓           │    │ Agent Login │    │ ↓                               │ │ │
│ │  │ JWT Token   │    │ ↓           │    │ Session/JWT Token               │ │ │
│ │  │ ↓           │    │ Staff Token │    │ ↓                               │ │ │
│ │  │ localStorage│    │ ↓           │    │ localStorage                    │ │ │
│ │  │ userRole    │    │ localStorage│    │ userRole: 'corporate'           │ │ │
│ │  │ agentInfo   │    │ staffInfo   │    │ corporateInfo                   │ │ │
│ │  └─────────────┘    └─────────────┘    └─────────────────────────────────┘ │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                       │                                         │
│ ┌─────────────────────────────────────┼─────────────────────────────────────┐   │
│ │                 MIDDLEWARE CHAIN    │                                     │   │
│ │                                     │                                     │   │
│ │  Request ──▶ verifyToken ──▶ roleCheck ──▶ Controller ──▶ Response        │   │
│ │     │              │              │               │              │        │   │
│ │     │              │              │               │              │        │   │
│ │  Headers      JWT Decode     Role Verify     Business      JSON      │   │
│ │  - Auth       - Expiry       - Agent/Staff   Logic        Response   │   │
│ │  - Agent-Key  - Signature    - Corporate     - Database   - Status    │   │
│ │               - Payload      - Permissions   - External   - Headers   │   │
│ │                                              APIs                     │   │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                       │                                         │
│ ┌─────────────────────────────────────┼─────────────────────────────────────┐   │
│ │              PROTECTED ROUTES       │                                     │   │
│ │                                     │                                     │   │
│ │  ┌─────────────────┐ ┌──────────────▼──┐ ┌─────────────────────────────┐  │   │
│ │  │  Agent Routes   │ │  Staff Routes   │ │    Corporate Routes         │  │   │
│ │  │                 │ │                 │ │                             │  │   │
│ │  │ ✓ Profile Mgmt  │ │ ✓ Inherit Agent │ │ ✓ Production Management     │  │   │
│ │  │ ✓ Booking Mgmt  │ │ ✓ Project Scope │ │ ✓ Project Management        │  │   │
│ │  │ ✓ Amount Mgmt   │ │ ✓ Corporate     │ │ ✓ Staff Management          │  │   │
│ │  │ ✓ All Services  │ │   Bookings      │ │ ✓ Booking Oversight         │  │   │
│ │  └─────────────────┘ └─────────────────┘ └─────────────────────────────┘  │   │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## Security Architecture

### Multi-Layer Security Model

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           SECURITY ARCHITECTURE                                 │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                        FRONTEND SECURITY                                    │ │
│ │                                                                             │ │
│ │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐   │ │
│ │  │    HTTPS    │  │   Routing   │  │   Storage   │  │   Input         │   │ │
│ │  │ Enforcement │  │ Protection  │  │ Protection  │  │ Validation      │   │ │
│ │  │             │  │             │  │             │  │                 │   │ │
│ │  │ • SSL/TLS   │  │ • Private   │  │ • Token     │  │ • XSS Prevention│   │ │
│ │  │ • Secure    │  │   Routes    │  │   Storage   │  │ • CSRF Token    │   │ │
│ │  │   Cookies   │  │ • Role      │  │ • Sensitive │  │ • Form          │   │ │
│ │  │ • HSTS      │  │   Guards    │  │   Data      │  │   Sanitization │   │ │
│ │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────────┘   │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                       │                                         │
│ ┌─────────────────────────────────────┼─────────────────────────────────────┐   │
│ │                  TRANSPORT SECURITY │                                     │   │
│ │                                     │                                     │   │
│ │  ┌─────────────────┐ ┌──────────────▼──┐ ┌─────────────────────────────┐  │   │
│ │  │      CORS       │ │   JWT Tokens    │ │        Headers              │  │   │
│ │  │                 │ │                 │ │                             │  │   │
│ │  │ • Origin        │ │ • Signed        │ │ • Content-Type              │  │   │
│ │  │   Validation    │ │ • Expiry        │ │ • Authorization             │  │   │
│ │  │ • Method        │ │ • Payload       │ │ • X-Agent-Unique-Key        │  │   │
│ │  │   Restrictions  │ │   Encryption    │ │ • Custom Headers            │  │   │
│ │  │ • Credentials   │ │ • Refresh       │ │                             │  │   │
│ │  │   Control       │ │   Strategy      │ │                             │  │   │
│ │  └─────────────────┘ └─────────────────┘ └─────────────────────────────┘  │   │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                       │                                         │
│ ┌─────────────────────────────────────┼─────────────────────────────────────┐   │
│ │                 BACKEND SECURITY    │                                     │   │
│ │                                     │                                     │   │
│ │  ┌─────────────────┐ ┌──────────────▼──┐ ┌─────────────────────────────┐  │   │
│ │  │ Authentication  │ │  Authorization  │ │        Data Security        │  │   │
│ │  │                 │ │                 │ │                             │  │   │
│ │  │ • JWT Verify    │ │ • Role-based    │ │ • Input Sanitization        │  │   │
│ │  │ • Token         │ │   Access        │ │ • SQL Injection Prevention  │  │   │
│ │  │   Blacklist     │ │ • Resource      │ │ • XSS Protection            │  │   │
│ │  │ • Session       │ │   Permissions   │ │ • File Upload Validation    │  │   │
│ │  │   Management    │ │ • Agent/Staff   │ │ • Data Encryption           │  │   │
│ │  │ • Rate Limiting │ │   Hierarchy     │ │ • Sensitive Data Masking    │  │   │
│ │  └─────────────────┘ └─────────────────┘ └─────────────────────────────┘  │   │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                       │                                         │
│ ┌─────────────────────────────────────┼─────────────────────────────────────┐   │
│ │               DATABASE SECURITY     │                                     │   │
│ │                                     │                                     │   │
│ │  ┌─────────────────┐ ┌──────────────▼──┐ ┌─────────────────────────────┐  │   │
│ │  │   Connection    │ │   Data Layer    │ │      Sensitive Data         │  │   │
│ │  │   Security      │ │    Security     │ │       Encryption            │  │   │
│ │  │                 │ │                 │ │                             │  │   │
│ │  │ • SSL/TLS       │ │ • Sequelize ORM │ │ • Passport Encryption       │  │   │
│ │  │ • Connection    │ │ • Prepared      │ │ • Document Encryption       │  │   │
│ │  │   Pooling       │ │   Statements    │ │ • PII Data Protection       │  │   │
│ │  │ • User          │ │ • Parameterized │ │ • IV Management             │  │   │
│ │  │   Privileges    │ │   Queries       │ │ • Key Rotation              │  │   │
│ │  │ • IP Whitelist  │ │ • Transaction   │ │                             │  │   │
│ │  │               │ │   Isolation     │ │                             │  │   │
│ │  └─────────────────┘ └─────────────────┘ └─────────────────────────────┘  │   │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## Data Flow Diagrams

### Flight Booking Flow

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                          FLIGHT BOOKING DATA FLOW                               │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                            SEARCH PHASE                                     │ │
│ │                                                                             │ │
│ │  User Input ──▶ Frontend ──▶ API ──▶ Travelport ──▶ Database ──▶ Response   │ │
│ │      │              │          │           │             │            │     │ │
│ │  • Origin        • Validate  • Auth     • SOAP XML   • SearchRequest • JSON │ │
│ │  • Destination   • Format    • Route    • Flight     • Cache Results• Cache │ │
│ │  • Dates         • Search    • Params   • Search     • Pricing Info • UI    │ │
│ │  • Passengers    • Request   • Headers  • Response   • Segments     Update │ │
│ │                                                                             │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                       │                                         │
│ ┌─────────────────────────────────────┼─────────────────────────────────────┐   │
│ │                    BOOKING PHASE    │                                     │   │
│ │                                     │                                     │   │
│ │  User Select ──▶ Traveler Info ──▶ │Pricing ──▶ Payment ──▶ Confirmation │   │
│ │      │                │            │     │          │           │         │   │
│ │  • Flight        • Personal Data   │ • Markup     • Gateway  • PNR      │   │
│ │  • Fare          • Passport Info   │ • Taxes      • Razorpay • Ticket    │   │
│ │  • Seats         • Contact Details │ • Total      • Status   • Email     │   │
│ │  • Services      • Document Upload │ • Currency   • Confirm  • SMS       │   │
│ │                                    │                                     │   │
│ └─────────────────────────────────────┼─────────────────────────────────────┐   │
│                                       │                                     │   │
│ ┌─────────────────────────────────────┼─────────────────────────────────────┐   │
│ │                  DATABASE WRITES    │                                     │   │
│ │                                     │                                     │   │
│ │  SearchRequest ──▶ FlightBooking ──▶│FlightTravelers ──▶ AirSegment ──▶   │   │
│ │       │                 │           │       │                │         │   │
│ │   • User Query      • Booking      │   • Personal       • Flight    │   │
│ │   • Parameters      • Agent ID     │     Details          Details    │   │
│ │   • Results Cache   • PNR          │   • Documents       • Pricing   │   │
│ │   • Pricing         • Status       │   • Encryption      • Segments  │   │
│ │                                    │                                     │   │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### User Authentication Flow

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                         AUTHENTICATION DATA FLOW                                │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                           LOGIN PROCESS                                     │ │
│ │                                                                             │ │
│ │  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐  │ │
│ │  │    USER     │    │  FRONTEND   │    │   BACKEND   │    │  DATABASE   │  │ │
│ │  │             │    │             │    │             │    │             │  │ │
│ │  │ Credentials │───▶│ Validation  │───▶│ Auth Check  │───▶│ User Lookup │  │ │
│ │  │             │    │             │    │             │    │             │  │ │
│ │  │ • Email     │    │ • Format    │    │ • Password  │    │ • Agents    │  │ │
│ │  │ • Password  │    │ • Required  │    │   Hash      │    │ • Staff     │  │ │
│ │  │ • User Type │    │ • Length    │    │ • Role      │    │ • Corporate │  │ │
│ │  │             │    │ • Security  │    │   Verify    │    │ • Active    │  │ │
│ │  └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘  │ │
│ │         │                   │                   │                   │      │ │
│ │         │                   │                   │                   │      │ │
│ │  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐  │ │
│ │  │   SESSION   │◀───│    TOKEN    │◀───│  RESPONSE   │◀───│   RESULT    │  │ │
│ │  │             │    │             │    │             │    │             │  │ │
│ │  │ localStorage│    │ • JWT Sign  │    │ • Success   │    │ • User Data │  │ │
│ │  │ • userRole  │    │ • Expiry    │    │ • User Info │    │ • Permissions│  │ │
│ │  │ • agentInfo │    │ • Payload   │    │ • Token     │    │ • Status    │  │ │
│ │  │ • authToken │    │ • Secret    │    │ • Role      │    │             │  │ │
│ │  └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘  │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                       │                                         │
│ ┌─────────────────────────────────────┼─────────────────────────────────────┐   │
│ │                 ROUTE PROTECTION    │                                     │   │
│ │                                     │                                     │   │
│ │  ┌─────────────┐    ┌─────────────┐ │ ┌─────────────┐    ┌─────────────┐  │   │
│ │  │  PRIVATE    │    │   VERIFY    │ │ │    ROLE     │    │   ACCESS    │  │   │
│ │  │   ROUTE     │    │   TOKEN     │ │ │   CHECK     │    │  GRANTED    │  │   │
│ │  │             │    │             │ │ │             │    │             │  │   │
│ │  │ • Check     │───▶│ • JWT       │─┼▶│ • Agent     │───▶│ • Component │  │   │
│ │  │   Storage   │    │   Decode    │ │ │ • Staff     │    │   Render    │  │   │
│ │  │ • Validate  │    │ • Expiry    │ │ │ • Corporate │    │ • API       │  │   │
│ │  │   Role      │    │ • Signature │ │ │ • Admin     │    │   Access    │  │   │
│ │  └─────────────┘    └─────────────┘ │ └─────────────┘    └─────────────┘  │   │
│ │         │                   │       │         │                   │      │   │
│ │         ▼                   ▼       │         ▼                   ▼      │   │
│ │  ┌─────────────────────────────────┐│ ┌─────────────────────────────────┐  │   │
│ │  │        REDIRECT TO LOGIN        ││ │        CONTINUE TO APP          │  │   │
│ │  │                                 ││ │                                 │  │   │
│ │  │ • Clear Storage                 ││ │ • Load User Context             │  │   │
│ │  │ • Navigate to /                 ││ │ • Initialize App State          │  │   │
│ │  │ • Show Login Form               ││ │ • Enable Protected Features     │  │   │
│ │  └─────────────────────────────────┘│ └─────────────────────────────────┘  │   │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────┘
```

<function_calls>
<invoke name="mark_todo_as_done">
<parameter name="todo_ids">["f3ae8efc-a912-4a51-a0b6-0d53a8e16e76", "407a1ed3-d809-4bb1-9a5d-7dd22ebeb3b5"]