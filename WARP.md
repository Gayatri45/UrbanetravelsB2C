# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

**Urbane Agent** is a comprehensive B2B travel booking platform designed for travel agents and corporate clients. The system handles multi-service bookings (flights, hotels, visas) with complex pricing, markup management, and external API integrations.

### Core Architecture
- **Frontend**: React 18 + Vite with TypeScript support, TailwindCSS 4.x, and React Router v7
- **Backend**: Node.js/Express with dual MySQL database architecture using Sequelize ORM
- **Multi-service Architecture**: Modular design with separate domains for flights, hotels, visa processing, and corporate travel
- **Authentication**: JWT-based agent authentication with role-based access control (RBAC)
- **File Management**: Multer-based uploads with local storage (extensible to cloud)
- **External Integrations**: Travelport UAPI, hotel booking APIs, Razorpay payments, SMS/email services

## Development Commands

### Quick Start
```bash
# Clone and setup (run from project root)
git clone <repository-url>
cd AgentsPanel

# Setup backend
cd backend
npm install
cp .env.example .env  # Configure database and API credentials
node server.js

# Setup frontend (new terminal)
cd ../frontend
npm install
npm run dev
```

### Frontend Development
```bash
cd frontend

# Development
npm run dev          # Start dev server on port 5445
npm run build        # Production build
npm run preview      # Preview production build

# Code Quality
npm run lint         # ESLint (via eslint.config.js)
npm run format       # Prettier formatting
```

### Backend Development
```bash
cd backend

# Development
node server.js       # Start server (port from env PORT)
node seed.js         # Seed database with initial data

# Database Operations
# Models auto-sync on startup (server.js lines 279-282)
# For fresh sync: set { alter: true } in sequelize.sync() calls
```

### Testing & Quality
```bash
# Frontend linting
cd frontend && npm run lint

# Backend API testing
curl http://localhost:3000/api/health
curl http://localhost:3000/api/exchange/authenticate
```

## Architecture Overview

### Critical Architectural Patterns

**Dual Database Architecture**: The system uses two separate MySQL databases:
- `adminurbane`: Configuration, master data, agent registrations  
- `agenturbane`: Transactional data, bookings, operational records

**Role-Based Access Control**: Four distinct user types with hierarchical permissions:
- **System Admin**: Full control, agent approvals, system configuration
- **Agents**: Independent booking operations, markup control, financial management  
- **Staff**: Project-scoped corporate employees with limited booking access
- **Corporate**: Production management, project oversight, staff management

**Service-Oriented Modules**: Domain-driven design with clear separation:
- Flight booking with Travelport UAPI integration
- Hotel booking with multiple supplier APIs
- Visa application processing with document management
- Corporate travel with project-based access control

### Frontend Structure
- **Multi-Layout System**: 
  - `DefaultLayout` - Full agent dashboard with sidebar navigation
  - `UserLayout` - Simplified booking flow interface
  - `CooperateLayout` - Corporate dashboard with project management
- **Domain Modules**:
  - `/Hotels/` - Complete hotel booking flow with search, details, payment
  - `/Visa/` - Multi-step visa application with document upload/encryption  
  - `/CooperatePanel/` - Project management, staff assignments, corporate bookings
  - `/pages/Flights/` - Flight search, traveler management, booking confirmation
- **Authentication Flow**: `PrivateRoute` with JWT validation and role-based route guards
- **State Management**: React Context for complex booking flows, localStorage for auth persistence

### Backend Architecture
- **Database Connections** (config/db.js, config/agentdb.js):
  - `adminsequelize` - Configuration DB (adminurbane): Agent registrations, visa config, system settings
  - `agentsequelize` - Transactional DB (agenturbane): Active bookings, travelers, payments
- **Service-Based Route Organization**:
  - `/backend/Flights/` - Flight controllers, routes (Travelport UAPI integration)
  - `/backend/Hotels/` - Hotel booking system with multiple supplier support
  - `/backend/Visa/` - Visa application processing with document encryption
  - `/backend/controllers/` - Agent, corporate, and financial management
- **Critical Integrations**:
  - **Travelport UAPI**: OAuth 2.0 flow (server.js lines 313-341), flight search/booking XML processing
  - **Payment Processing**: Razorpay integration for booking payments and refunds
  - **Document Security**: Simple-encryptor for sensitive document storage
  - **Communication**: Nodemailer (email), Twilio (SMS) for booking confirmations
- **Middleware Stack**: CORS, body-parser, JWT authentication, file upload (multer)
- **File Management**: Local uploads to `~/Documents/uploads`, with database linking

### Database Models
The system uses Sequelize ORM with extensive models:
- **Flight Booking**: `FlightBooking`, `FlightTravelers`, `SectorDetails`, `OptionalServices`
- **Hotels**: `HotelsBookings`, `HotelsUsers`, `HotelsRates`
- **Visa**: `VisaBookings`, `VisaTravellers`, `VisaCountry`, `VisaType`, `VisaFees`
- **Corporate**: Agent registration and corporate project management
- **Shared**: `SearchRequest`, `Bookings` (unified booking tracker)

### Key Integrations
- **Travelport UAPI**: Flight search, pricing, booking, and ticketing
- **OAuth Flow**: Token-based authentication for external APIs
- **Payment Processing**: Integrated payment gateways for booking completion
- **Document Management**: Encrypted document storage for visa applications

## Environment Setup

### Required Environment Variables
```bash
# Database Configuration
DB1_NAME=adminurbane
DB2_NAME=agenturbane
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_DIALECT=mysql

# Server Configuration
PORT=3000

# Travelport API Configuration
TRAVELPORT_USERNAME=
TRAVELPORT_PASSWORD=
TRAVELPORT_APP_KEY=
TRAVELPORT_APP_SECRET=
TRAVELPORT_ACCESS_GROUP=
TRAVELPORT_PCC=
```

## Development Workflow

### Adding New Features
1. **Frontend**: Create components in appropriate module directory (`Hotels/`, `Visa/`, etc.)
2. **Backend**: Add routes in corresponding route files and create/update models
3. **Database**: Use Sequelize migrations for schema changes
4. **Integration**: Update both frontend and backend for API integration

### Working with Bookings
- All bookings go through a unified `SearchRequest` system
- Multi-step booking flow: Search → Select → Traveler Details → Payment → Confirmation
- Each booking type (flight/hotel/visa) has its own specialized models but shares common booking infrastructure

### File Uploads
- Images/documents are uploaded to `~/Documents/uploads`
- Files are linked to bookings via database relationships
- Use existing upload endpoints: `/api/upload` (images) and `/api/upload-pdf` (PDFs)

### Testing External APIs
- Flight search uses Travelport UAPI (requires valid credentials)
- Use authentication endpoint `/api/exchange/authenticate` to test API connectivity
- Eligibility checks available at `/api/exchange/eligibility/:value`

## Common Development Tasks

### Database Operations
```bash
# Models are auto-synced on server start
# To force sync: set alter: true in server.js sequelize.sync()
```

### Frontend Styling
- Uses TailwindCSS with extensive custom configuration
- Dark mode support via 'class' strategy
- Custom color schemes and spacing defined in `tailwind.config.js`

### Adding New Routes
- Frontend: Update `routes/index.js` or `routes/index1.js`
- Backend: Add to appropriate route file and import in `app.js`

## Port Configuration
- **Frontend**: Port 5445 (configured in `vite.config.js`)
- **Backend**: Port specified in environment variable `PORT`
- **CORS**: Configured for localhost development on multiple ports

## Important Notes
- The system handles sensitive data (passports, payment info) - ensure proper encryption
- Flight bookings integrate with Travelport's complex XML-based API
- Corporate features support multi-project booking management
- The file upload system stores files locally but can be extended for cloud storage