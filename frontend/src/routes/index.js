import { lazy } from 'react';

const FlightsFilteration = lazy(() => import('../pages/Flights/FlightFilteration'));
const FlightBookingPage = lazy(() => import('../pages/Flights/FlightBookingPage'));
const FlightNextPage = lazy(() => import('../pages/Flights/Flightsnextpage'));
const AddUrbaneChargesPage = lazy(() => import('../pages/Flights/AddUrbaneChargesPage'));
const PaymentGatewayPage = lazy(() => import('../pages/Flights/PaymentGatewayPage'))

const coreRoutes = [
  {
    path: '/flightsfilteration',
    title: 'FlightsFilteration',
    component: FlightsFilteration,
  },
  {
    path: '/services/flights',
    title: 'FlightBookingPage',
    component: FlightBookingPage,
  },
  {
    path: '/travelerDetails',
    title: 'FlightNextPage',
    component: FlightNextPage,
  },
  {
    path: '/reviewmarkupPage',
    title: 'AddUrbaneChargesPage',
    component: AddUrbaneChargesPage,
  },
  {
    path: '/payment-gateway',
    title: 'PaymentGatewayPage',
    component: PaymentGatewayPage,
  }    
];

const routes = [...coreRoutes];
export default routes;
