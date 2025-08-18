import { lazy } from 'react';

const FlightsFilteration = lazy(() => import('../pages/Flights/FlightFilteration'));
const FlightBookingPage = lazy(() => import('../pages/Flights/FlightBookingPage'));
const FlightNextPage = lazy(() => import('../pages/Flights/Flightsnextpage'));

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
  }  
];

const routes = [...coreRoutes];
export default routes;
