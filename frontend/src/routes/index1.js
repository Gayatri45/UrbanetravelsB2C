

import { Component, lazy } from 'react';

const Calendar = lazy(() => import('../pages/Calendar'));
const AgentCallBackSupport = lazy(() => import('../components/Support/Agent-Call-Back-Support'));
const ImportPNR = lazy(() => import('../components/Support/Import-pnr'));
const CreditRequest = lazy(() => import('../components/Support/Credit-Request'));
const EscalationMatrix = lazy(() => import('../components/Support/Escalation-matrix'));
const UploadAmount = lazy(() => import('../components/Support/Upload-Amount'));
const AirlineInformation = lazy(() => import('../components/Support/Airline-Information'));
const CancellationPolicy = lazy(() => import('../components/Support/Cancellation-policy'));
const DepositUpdate = lazy(() => import('../components/Support/Deposit-Update'));
const CreditDebitCard = lazy(() => import('../components/Admin/Credit-debit-cards'));
const AddMarkupAfterBooking = lazy(() => import('../components/Admin/Add-markup-after-booking'));
const SetMarkup = lazy(() => import('../components/Admin/Set-Markup'));
const CommissionDetails = lazy(() => import('../components/Admin/Commission-details'));
const AgentProfile = lazy(() => import('../pages/Profile'));
const MyBookings = lazy(() => import('../Hotels/Mybooking'));
const CustomerTable = lazy(() => import('../Hotels/CustomerTable'));
const GroupPage = lazy(() => import('../Hotels/GroupPage'));
const VisaBookings = lazy(() => import('../Visa/VisaBookings'));
const VisaCustomer = lazy(() => import('../Visa/VisaCustomer'));
const VisaApplicant = lazy(() => import('../Visa/VisaApplicants'));
const FlightsBooking = lazy(() => import('../components/AgentFlights/FlightsBookingPage'));

const coreRoutes = [
     {
    path: '/bookings/flights',
    title: 'FlightBooking',
    component: FlightsBooking,
  },
  {
    path: '/calendar',
    title: 'Calender',
    component: Calendar,
  },
  {
    path: '/support/agentCallBackSupport',
    title: 'Agent Call Back Support',
    component: AgentCallBackSupport,
  },
  {
    path:'/agents/hotels/my-booking',
    title: 'My Booking',
    component: MyBookings
  },
   {
    path:'/agents/hotels/group-customer',
    title: 'Group Page',
    component: GroupPage
  },
  {
    path:'/agents/hotels/customer',
    title: 'Customer',
    component: CustomerTable
  },
  {
    path: '/support/importPnr',
    title: 'Import PNR',
    component: ImportPNR,
  },
  {
    path: '/support/creditRequest',
    title: 'Credit Request',
    component: CreditRequest,
  },
  {
    path: '/agents/visabookings',
    title: 'Visa Bookings',
    component: VisaBookings,
  },
   {
    path: '/agents/visa-customer',
    title: 'Visa Bookings',
    component:VisaCustomer ,
  },
   {
    path: '/agents/visa-applicants',
    title: 'Visa Applicants',
    component:VisaApplicant ,
  },
  
  {
    path: '/support/escalationMatrix',
    title: 'Escalation Matrix',
    component: EscalationMatrix,
  },
  {
    path: '/support/uploadAmount',
    title: 'Upload Amount',
    component: UploadAmount,
  },
  {
    path: '/support/airlineInformation',
    title: 'Airline Information',
    component: AirlineInformation,
  },
  {
    path: '/support/cancellationPolicy',
    title: 'Cancellation Policy',
    component: CancellationPolicy,
  },
  {
    path: '/support/depositUpdate',
    title: 'Deposit Update',
    component: DepositUpdate,
  },
  {
    path: '/admin/savecards',
    title: 'Credit/Debit Card',
    component: CreditDebitCard,
  },
  {
    path: '/admin/addMarkupAfterBooking',
    title: 'Add Markup After Booking',
    component: AddMarkupAfterBooking,
  },
  {
    path: '/admin/setMarkup',
    title: 'Set Markup',
    component: SetMarkup,
  },
  {
    path: '/admin/showCommissionDetails',
    title: 'Show Commission Details',
    component: CommissionDetails,
  },
  {
    path: '/admin/agentProfile',
    title: 'Agent Profile',
    component: AgentProfile,
  }
];

const routes = [...coreRoutes];
export default routes;
