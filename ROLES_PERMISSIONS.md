# Urbane Agent Platform - User Roles and Permissions

## Table of Contents
1. [Role Overview](#role-overview)
2. [Agent Role](#agent-role)
3. [Staff Role](#staff-role)
4. [Corporate Role](#corporate-role)
5. [System Admin Role](#system-admin-role)
6. [Permission Matrix](#permission-matrix)
7. [Role Inheritance](#role-inheritance)
8. [Access Control Flow](#access-control-flow)

## Role Overview

The Urbane Agent platform implements a hierarchical role-based access control (RBAC) system with four primary user types, each with distinct capabilities and access patterns.

### Role Hierarchy

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                            ROLE HIERARCHY                                       │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│                          ┌─────────────────┐                                   │
│                          │  SYSTEM ADMIN   │                                   │
│                          │                 │                                   │
│                          │ • Full System   │                                   │
│                          │   Control       │                                   │
│                          │ • Agent         │                                   │
│                          │   Approval      │                                   │
│                          │ • Configuration │                                   │
│                          └─────────┬───────┘                                   │
│                                    │                                           │
│                                    │                                           │
│              ┌─────────────────────┼─────────────────────┐                     │
│              │                     │                     │                     │
│              ▼                     ▼                     ▼                     │
│    ┌─────────────────┐   ┌─────────────────┐   ┌─────────────────┐             │
│    │    CORPORATE    │   │     AGENTS      │   │      STAFF      │             │
│    │                 │   │                 │   │                 │             │
│    │ • Production    │   │ • Independent   │   │ • Corporate     │             │
│    │   Management    │   │   Booking       │   │   Employees     │             │
│    │ • Project       │   │ • Full Service  │   │ • Limited       │             │
│    │   Oversight     │   │   Access        │   │   Scope         │             │
│    │ • Staff         │   │ • Markup        │   │ • Project       │             │
│    │   Management    │   │   Control       │   │   Based         │             │
│    └─────────────────┘   └─────────────────┘   └─────────────────┘             │
│                                    │                     │                     │
│                                    │                     │                     │
│                                    └─────────┬───────────┘                     │
│                                              │                                 │
│                                              ▼                                 │
│                                    ┌─────────────────┐                         │
│                                    │   END USERS     │                         │
│                                    │                 │                         │
│                                    │ • Flight        │                         │
│                                    │   Booking       │                         │
│                                    │ • Hotel         │                         │
│                                    │   Booking       │                         │
│                                    │ • Visa          │                         │
│                                    │   Application   │                         │
│                                    └─────────────────┘                         │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## Agent Role

### Agent Profile
- **Primary Users**: Independent travel agents, small travel agencies
- **Access Level**: Full platform access with business controls
- **Authentication**: Email + Password with JWT tokens
- **Database**: Primary records in `agenturbane.Agents` table

### Core Capabilities

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                             AGENT CAPABILITIES                                  │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                          BOOKING MANAGEMENT                                 │ │
│ │                                                                             │ │
│ │  ✅ Flight Search & Booking    ✅ Hotel Search & Booking                    │ │
│ │  ✅ Visa Applications          ✅ Traveler Management                       │ │
│ │  ✅ Pricing & Markup Control   ✅ Payment Processing                        │ │
│ │  ✅ Document Management        ✅ Booking Modifications                     │ │
│ │  ✅ Multi-passenger Bookings   ✅ Corporate Client Bookings                 │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                        FINANCIAL MANAGEMENT                                 │ │
│ │                                                                             │ │
│ │  ✅ Account Balance Management  ✅ Markup Configuration                      │ │
│ │  ✅ Commission Tracking         ✅ Payment Gateway Access                   │ │
│ │  ✅ Invoice Generation          ✅ Refund Processing                        │ │
│ │  ✅ Financial Reporting         ✅ Tax Management                           │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                         PROFILE MANAGEMENT                                  │ │
│ │                                                                             │ │
│ │  ✅ Profile Updates             ✅ Business Information                      │ │
│ │  ✅ Document Uploads            ✅ Compliance Management                     │ │
│ │  ✅ Contact Information         ✅ Logo & Branding                          │ │
│ │  ✅ GST & Tax Details           ✅ Website Integration                       │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                         SYSTEM ACCESS                                       │ │
│ │                                                                             │ │
│ │  ✅ Dashboard Analytics         ✅ Booking History                          │ │
│ │  ✅ Customer Management         ✅ Report Generation                        │ │
│ │  ✅ API Access                  ✅ Mobile Responsive UI                     │ │
│ │  ✅ Multi-layout Support        ✅ Real-time Notifications                  │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### Agent Approval Workflow

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                          AGENT APPROVAL PROCESS                                 │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  Registration ──▶ Document Review ──▶ Admin Approval ──▶ Account Activation     │
│       │                    │                    │                    │          │
│       │                    │                    │                    │          │
│   • Personal Info      • GST Verification   • Business Check    • Login Enabled │
│   • Business Details   • Address Proof     • Financial Review  • Full Access   │
│   • Contact Info       • Identity Docs     • Background Check  • Token Generation│
│   • GST Number         • Bank Details      • Reference Check   • Role Assignment│
│       │                    │                    │                    │          │
│       ▼                    ▼                    ▼                    ▼          │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐      │
│  │   PENDING   │    │  REVIEWING  │    │  APPROVED   │    │   ACTIVE    │      │
│  │             │    │             │    │             │    │             │      │
│  │ • No Access │    │ • Admin     │    │ • Credentials│    │ • Full      │      │
│  │ • Awaiting  │    │   Review    │    │   Created    │    │   Platform  │      │
│  │   Documents │    │ • Document  │    │ • Email      │    │   Access    │      │
│  │             │    │   Check     │    │   Sent       │    │ • Business  │      │
│  │             │    │             │    │             │    │   Operations│      │
│  └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘      │
│                                                │                                │
│                                                ▼                                │
│                                        ┌─────────────┐                         │
│                                        │  REJECTED   │                         │
│                                        │             │                         │
│                                        │ • Reason    │                         │
│                                        │   Provided  │                         │
│                                        │ • Re-apply  │                         │
│                                        │   Possible  │                         │
│                                        └─────────────┘                         │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## Staff Role

### Staff Profile  
- **Primary Users**: Corporate employees, production staff
- **Access Level**: Project-scoped access with corporate oversight
- **Authentication**: Inherit agent authentication + staff credentials
- **Database**: Records in `agenturbane.Staff` with corporate linkage

### Core Capabilities

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                             STAFF CAPABILITIES                                  │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                         PROJECT-BASED ACCESS                               │ │
│ │                                                                             │ │
│ │  ✅ Assigned Project Booking    ✅ Production-specific Access               │ │
│ │  ✅ Team Collaboration          ✅ Project Budget Tracking                  │ │
│ │  ✅ Client Communication        ✅ Corporate Policy Compliance              │ │
│ │  ✅ Booking on Behalf           ✅ Approval Workflows                       │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                           BOOKING SERVICES                                  │ │
│ │                                                                             │ │
│ │  ✅ Flight Bookings (Limited)   ✅ Hotel Bookings (Limited)                 │ │
│ │  ✅ Visa Applications           ✅ Traveler Data Entry                       │ │
│ │  ✅ Document Collection         ✅ Status Tracking                          │ │
│ │  ❌ Pricing Control             ❌ Markup Management                        │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                         CORPORATE INTEGRATION                               │ │
│ │                                                                             │ │
│ │  ✅ Corporate Dashboard         ✅ Project Assignment                        │ │
│ │  ✅ Team Communication          ✅ Manager Oversight                        │ │
│ │  ✅ Corporate Reports           ✅ Compliance Tracking                       │ │
│ │  ✅ Budget Visibility           ✅ Approval Routing                         │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### Staff Assignment Model

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           STAFF ASSIGNMENT MODEL                                │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  Corporate ──▶ Production ──▶ Projects ──▶ Staff Assignment ──▶ Booking Access  │
│       │              │            │              │                    │         │
│       │              │            │              │                    │         │
│   • Company      • Movies      • Project A    • Staff 1          • Flight      │
│   • Travel Dept  • TV Shows    • Project B    • Staff 2          • Hotel       │
│   • HR Admin     • Commercials • Project C    • Staff 3          • Visa        │
│   • Finance      • Events      • Project D    • Staff 4          • Documents   │
│       │              │            │              │                    │         │
│       ▼              ▼            ▼              ▼                    ▼         │
│  ┌─────────────┐┌─────────────┐┌─────────────┐┌─────────────┐┌─────────────┐    │
│  │ Corporate   ││ Production  ││  Project    ││   Staff     ││  Booking    │    │
│  │ Level       ││ Level       ││  Level      ││   Level     ││  Level      │    │
│  │             ││             ││             ││             ││             │    │
│  │ • Oversight ││ • Budget    ││ • Timeline  ││ • Tasks     ││ • Execute   │    │
│  │ • Policy    ││ • Resources ││ • Requirements│ • Access   ││ • Track     │    │
│  │ • Approval  ││ • Team      ││ • Deliverables│ • Limits   ││ • Report    │    │
│  │ • Reporting ││ • Schedule  ││ • Budget    ││ • Support   ││ • Comply    │    │
│  └─────────────┘└─────────────┘└─────────────┘└─────────────┘└─────────────┘    │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## Corporate Role

### Corporate Profile
- **Primary Users**: Production companies, corporate travel managers
- **Access Level**: Multi-project oversight and management
- **Authentication**: Corporate login with production management
- **Database**: Records in `agenturbane.Cooperate` table

### Core Capabilities

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           CORPORATE CAPABILITIES                                │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                       PRODUCTION MANAGEMENT                                 │ │
│ │                                                                             │ │
│ │  ✅ Multiple Productions        ✅ Production Budgeting                      │ │
│ │  ✅ Project Creation            ✅ Resource Allocation                       │ │
│ │  ✅ Timeline Management         ✅ Cost Center Management                    │ │
│ │  ✅ Vendor Management           ✅ Contract Management                       │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                         STAFF MANAGEMENT                                    │ │
│ │                                                                             │ │
│ │  ✅ Staff Assignment            ✅ Role Management                           │ │
│ │  ✅ Project Allocation          ✅ Access Control                           │ │
│ │  ✅ Performance Tracking        ✅ Training Management                       │ │
│ │  ✅ Approval Workflows          ✅ Communication Tools                       │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                        BOOKING OVERSIGHT                                    │ │
│ │                                                                             │ │
│ │  ✅ All Project Bookings        ✅ Approval Management                       │ │
│ │  ✅ Budget Monitoring           ✅ Policy Enforcement                        │ │
│ │  ✅ Vendor Relationships        ✅ Quality Control                          │ │
│ │  ✅ Compliance Tracking         ✅ Risk Management                          │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                         FINANCIAL CONTROL                                   │ │
│ │                                                                             │ │
│ │  ✅ Multi-project Budgeting     ✅ Cost Analysis                            │ │
│ │  ✅ Spend Tracking              ✅ Financial Reporting                       │ │
│ │  ✅ Invoice Management          ✅ Tax Compliance                           │ │
│ │  ✅ Audit Trail                 ✅ Payment Authorization                     │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### Corporate Workflow Model

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                         CORPORATE WORKFLOW MODEL                                │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│                      ┌─────────────────────────────────┐                       │
│                      │        CORPORATE LOGIN          │                       │
│                      │                                 │                       │
│                      │ • Authentication                │                       │
│                      │ • Role Verification             │                       │
│                      │ • Session Management            │                       │
│                      └─────────────┬───────────────────┘                       │
│                                    │                                           │
│                                    ▼                                           │
│                      ┌─────────────────────────────────┐                       │
│                      │      PRODUCTION DASHBOARD       │                       │
│                      │                                 │                       │
│                      │ • Active Productions            │                       │
│                      │ • Budget Overview               │                       │
│                      │ • Staff Allocation              │                       │
│                      │ • Recent Activities             │                       │
│                      └─────┬─────────────┬─────────────┘                       │
│                            │             │                                     │
│                            ▼             ▼                                     │
│              ┌─────────────────────┐   ┌─────────────────────┐                 │
│              │  PROJECT MANAGEMENT │   │   STAFF MANAGEMENT  │                 │
│              │                     │   │                     │                 │
│              │ • Create Projects   │   │ • Assign Staff      │                 │
│              │ • Assign Budgets    │   │ • Set Permissions   │                 │
│              │ • Set Timelines     │   │ • Monitor Activity  │                 │
│              │ • Track Progress    │   │ • Manage Training   │                 │
│              └─────────┬───────────┘   └───────────┬─────────┘                 │
│                        │                           │                           │
│                        └─────────────┬─────────────┘                           │
│                                      │                                         │
│                                      ▼                                         │
│                        ┌─────────────────────────────────┐                     │
│                        │       BOOKING OVERSIGHT        │                     │
│                        │                                 │                     │
│                        │ • Monitor All Bookings         │                     │
│                        │ • Approve High-Value Requests  │                     │
│                        │ • Track Budget Utilization     │                     │
│                        │ • Manage Vendor Relationships  │                     │
│                        │ • Ensure Policy Compliance     │                     │
│                        └─────────────────────────────────┘                     │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## System Admin Role

### Admin Profile
- **Primary Users**: Platform administrators, technical support
- **Access Level**: Complete system administration
- **Authentication**: Separate admin authentication system
- **Database**: Records in `adminurbane` database

### Core Capabilities

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           ADMIN CAPABILITIES                                    │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                        SYSTEM MANAGEMENT                                    │ │
│ │                                                                             │ │
│ │  ✅ Database Management         ✅ Server Configuration                      │ │
│ │  ✅ User Management             ✅ Security Settings                         │ │
│ │  ✅ System Monitoring           ✅ Performance Optimization                  │ │
│ │  ✅ Backup & Recovery           ✅ Update Management                         │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                        AGENT MANAGEMENT                                     │ │
│ │                                                                             │ │
│ │  ✅ Agent Registration Review   ✅ Account Activation                        │ │
│ │  ✅ Document Verification       ✅ Compliance Monitoring                     │ │
│ │  ✅ Financial Oversight         ✅ Performance Analytics                     │ │
│ │  ✅ Support & Troubleshooting   ✅ Training & Resources                      │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                      CONFIGURATION MANAGEMENT                               │ │
│ │                                                                             │ │
│ │  ✅ Visa Countries & Types      ✅ Pricing Configuration                     │ │
│ │  ✅ Fee Structure Management    ✅ API Integration Setup                     │ │
│ │  ✅ Payment Gateway Config      ✅ Email & SMS Templates                     │ │
│ │  ✅ Business Rules Engine       ✅ Workflow Management                       │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                       PLATFORM OVERSIGHT                                    │ │
│ │                                                                             │ │
│ │  ✅ All Booking Monitoring      ✅ Financial Transaction Oversight          │ │
│ │  ✅ Dispute Resolution          ✅ Regulatory Compliance                     │ │
│ │  ✅ Audit Trail Management      ✅ Security Incident Response               │ │
│ │  ✅ Platform Analytics          ✅ Strategic Planning Support               │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## Permission Matrix

### Complete Access Control Matrix

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                            PERMISSION MATRIX                                    │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│ FEATURE / CAPABILITY               │ ADMIN │ CORPORATE │ AGENT │ STAFF │        │
│                                    │       │           │       │       │        │
│ ═══════════════════════════════════│═══════│═══════════│═══════│═══════│        │
│ AUTHENTICATION & ACCESS            │       │           │       │       │        │
│ • Login Access                     │   ✅   │     ✅     │   ✅   │   ✅   │        │
│ • Multi-role Support               │   ✅   │     ❌     │   ❌   │   ❌   │        │
│ • Session Management               │   ✅   │     ✅     │   ✅   │   ✅   │        │
│ • Password Management              │   ✅   │     ✅     │   ✅   │   🟡   │        │
│                                    │       │           │       │       │        │
│ USER MANAGEMENT                    │       │           │       │       │        │
│ • Agent Registration Review        │   ✅   │     ❌     │   ❌   │   ❌   │        │
│ • Agent Approval/Rejection         │   ✅   │     ❌     │   ❌   │   ❌   │        │
│ • Staff Assignment                 │   ✅   │     ✅     │   ❌   │   ❌   │        │
│ • Profile Management               │   ✅   │     ✅     │   ✅   │   🟡   │        │
│                                    │       │           │       │       │        │
│ BOOKING OPERATIONS                 │       │           │       │       │        │
│ • Flight Search                    │   ✅   │     ✅     │   ✅   │   ✅   │        │
│ • Flight Booking                   │   ✅   │     ✅     │   ✅   │   🟡   │        │
│ • Hotel Search                     │   ✅   │     ✅     │   ✅   │   ✅   │        │
│ • Hotel Booking                    │   ✅   │     ✅     │   ✅   │   🟡   │        │
│ • Visa Applications               │   ✅   │     ✅     │   ✅   │   ✅   │        │
│ • Booking Modifications           │   ✅   │     ✅     │   ✅   │   🟡   │        │
│ • Cancellations                   │   ✅   │     ✅     │   ✅   │   🟡   │        │
│                                    │       │           │       │       │        │
│ FINANCIAL OPERATIONS               │       │           │       │       │        │
│ • Pricing Control                  │   ✅   │     🟡     │   ✅   │   ❌   │        │
│ • Markup Management                │   ✅   │     🟡     │   ✅   │   ❌   │        │
│ • Payment Processing               │   ✅   │     ✅     │   ✅   │   🟡   │        │
│ • Refund Management                │   ✅   │     ✅     │   ✅   │   🟡   │        │
│ • Financial Reporting              │   ✅   │     ✅     │   ✅   │   🟡   │        │
│                                    │       │           │       │       │        │
│ PROJECT MANAGEMENT                 │       │           │       │       │        │
│ • Production Management            │   ✅   │     ✅     │   ❌   │   ❌   │        │
│ • Project Creation                 │   ✅   │     ✅     │   ❌   │   ❌   │        │
│ • Project Assignment               │   ✅   │     ✅     │   ❌   │   ❌   │        │
│ • Project Tracking                 │   ✅   │     ✅     │   🟡   │   🟡   │        │
│                                    │       │           │       │       │        │
│ SYSTEM CONFIGURATION               │       │           │       │       │        │
│ • Visa Configuration               │   ✅   │     ❌     │   ❌   │   ❌   │        │
│ • API Management                   │   ✅   │     ❌     │   ❌   │   ❌   │        │
│ • Payment Gateway Config           │   ✅   │     ❌     │   ❌   │   ❌   │        │
│ • Email Templates                  │   ✅   │     ❌     │   ❌   │   ❌   │        │
│                                    │       │           │       │       │        │
│ REPORTING & ANALYTICS              │       │           │       │       │        │
│ • System Analytics                 │   ✅   │     ❌     │   ❌   │   ❌   │        │
│ • Business Analytics               │   ✅   │     ✅     │   ✅   │   🟡   │        │
│ • Performance Reports              │   ✅   │     ✅     │   ✅   │   🟡   │        │
│ • Audit Reports                    │   ✅   │     ✅     │   🟡   │   🟡   │        │
│                                    │       │           │       │       │        │
│ ═══════════════════════════════════│═══════│═══════════│═══════│═══════│        │
│                                    │       │           │       │       │        │
│ Legend:                            │       │           │       │       │        │
│ ✅ Full Access                     │       │           │       │       │        │
│ 🟡 Limited/Conditional Access      │       │           │       │       │        │
│ ❌ No Access                       │       │           │       │       │        │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## Role Inheritance

### Inheritance Hierarchy

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                            ROLE INHERITANCE                                     │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│                            ┌─────────────────┐                                 │
│                            │  SYSTEM ADMIN   │                                 │
│                            │                 │                                 │
│                            │ Inherits: NONE  │                                 │
│                            │ (Root Level)    │                                 │
│                            └─────────┬───────┘                                 │
│                                      │                                         │
│                                      │ Admin Override                          │
│                                      │ All Permissions                         │
│                                      │                                         │
│                   ┌──────────────────┼──────────────────┐                      │
│                   │                  │                  │                      │
│                   ▼                  │                  ▼                      │
│         ┌─────────────────┐          │        ┌─────────────────┐              │
│         │    CORPORATE    │          │        │     AGENTS      │              │
│         │                 │          │        │                 │              │
│         │ Inherits: NONE  │          │        │ Inherits: NONE  │              │
│         │ (Independent)   │          │        │ (Independent)   │              │
│         └─────────┬───────┘          │        └─────────┬───────┘              │
│                   │                  │                  │                      │
│                   │ Corporate        │                  │ Agent                │
│                   │ Management       │                  │ Business             │
│                   │ Permissions      │                  │ Permissions          │
│                   │                  │                  │                      │
│                   ▼                  │                  ▼                      │
│         ┌─────────────────┐          │        ┌─────────────────┐              │
│         │      STAFF      │          │        │   END USERS     │              │
│         │                 │          │        │                 │              │
│         │ Inherits:       │          │        │ Inherits:       │              │
│         │ • Agent Login   │          │        │ • Basic Booking │              │
│         │ • Basic Booking │          │        │ • User Interface│              │
│         │ • Limited Scope │          │        │ • Public Access │              │
│         │                 │          │        │                 │              │
│         │ Restrictions:   │          │        │ Restrictions:   │              │
│         │ • Project-bound │          │        │ • No Management │              │
│         │ • No Pricing    │          │        │ • No Backend    │              │
│         │ • No Admin      │          │        │ • Agent-guided  │              │
│         └─────────────────┘          │        └─────────────────┘              │
│                                      │                                         │
│                                      ▼                                         │
│                         ┌─────────────────────────────────┐                   │
│                         │      PERMISSION OVERRIDE       │                   │
│                         │                                 │                   │
│                         │ Admin can override any role's   │                   │
│                         │ permissions for:                │                   │
│                         │                                 │                   │
│                         │ • Emergency access              │                   │
│                         │ • Troubleshooting               │                   │
│                         │ • System maintenance            │                   │
│                         │ • Compliance requirements       │                   │
│                         │ • Security investigations       │                   │
│                         └─────────────────────────────────┘                   │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## Access Control Flow

### Authentication & Authorization Flow

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                         ACCESS CONTROL FLOW                                     │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  User Login ──▶ Role Detection ──▶ Permission Check ──▶ Resource Access         │
│      │               │                    │                     │               │
│      │               │                    │                     │               │
│  • Credentials    • userRole          • Route Match        • Component       │
│  • User Type      • localStorage      • API Endpoint       • API Call        │
│  • Session        • Database          • Action Type        • Data Access     │
│  • Device         • Token Payload     • User Context       • Function       │
│      │               │                    │                     │               │
│      ▼               ▼                    ▼                     ▼               │
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                        ROLE-BASED ROUTING                                   │ │
│ │                                                                             │ │
│ │  if (userRole === 'admin') {                                                │ │
│ │    // Full system access                                                    │ │
│ │    return <AdminDashboard />                                                │ │
│ │  }                                                                          │ │
│ │                                                                             │ │
│ │  if (userRole === 'corporate') {                                            │ │
│ │    // Corporate management access                                           │ │
│ │    return <CooperateLayout />                                               │ │
│ │  }                                                                          │ │
│ │                                                                             │ │
│ │  if (userRole === 'agent') {                                                │ │
│ │    // Full agent business access                                            │ │
│ │    return <DefaultLayout />                                                 │ │
│ │  }                                                                          │ │
│ │                                                                             │ │
│ │  if (userRole === 'staff') {                                                │ │
│ │    // Limited project access                                                │ │
│ │    return <StaffLimitedLayout />                                            │ │
│ │  }                                                                          │ │
│ │                                                                             │ │
│ │  // No valid role                                                           │ │
│ │  return <Navigate to="/login" />                                            │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                        API PERMISSION MIDDLEWARE                            │ │
│ │                                                                             │ │
│ │  function verifyToken(req, res, next) {                                     │ │
│ │    // 1. Extract JWT token                                                  │ │
│ │    // 2. Verify token signature                                             │ │
│ │    // 3. Check token expiration                                             │ │
│ │    // 4. Extract user role                                                  │ │
│ │    // 5. Attach user context to request                                     │ │
│ │    next();                                                                  │ │
│ │  }                                                                          │ │
│ │                                                                             │ │
│ │  function checkPermission(requiredRole) {                                   │ │
│ │    return (req, res, next) => {                                             │ │
│ │      if (!hasPermission(req.user.role, requiredRole)) {                    │ │
│ │        return res.status(403).json({ error: 'Insufficient permissions' }); │ │
│ │      }                                                                      │ │
│ │      next();                                                                │ │
│ │    };                                                                       │ │
│ │  }                                                                          │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │                       RESOURCE ACCESS CONTROL                               │ │
│ │                                                                             │ │
│ │  Database Level:                                                            │ │
│ │  • Agent can access own bookings + assigned clients                         │ │
│ │  • Staff can access project-specific bookings only                          │ │
│ │  • Corporate can access all production bookings                             │ │
│ │  • Admin can access all system data                                         │ │
│ │                                                                             │ │
│ │  API Level:                                                                 │ │
│ │  • Route-specific role requirements                                         │ │
│ │  • Parameter validation based on user context                               │ │
│ │  • Resource ownership verification                                          │ │
│ │  • Action authorization before execution                                    │ │
│ │                                                                             │ │
│ │  UI Level:                                                                  │ │
│ │  • Conditional component rendering                                          │ │
│ │  • Menu item visibility control                                             │ │
│ │  • Feature flag based access                                                │ │
│ │  • Progressive disclosure based on permissions                              │ │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────┘
```

This comprehensive roles and permissions documentation provides a complete overview of the access control system in the Urbane Agent platform, including detailed capability matrices, inheritance patterns, and implementation flows.