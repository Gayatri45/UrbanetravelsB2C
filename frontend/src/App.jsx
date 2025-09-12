import { Suspense, lazy, useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import ECommerce from "./pages/Dashboard/ECommerce";
import Loader from "./common/Loader";
import coreRoutes from "./routes/index";
import routes1 from "./routes/index1";

import LandingPage from "./pages/LandingPage";
import FlightsFilteration from "./pages/Flights/FlightFilteration";
import ExchangeTicket from "./pages/Flights/Exchange";
import TicketingSuccess from "./pages/TicketingSuccess";
import CancelTicket from "./pages/CancelTicket";
import ChangeTicket from "./pages/ChangeTicket";
import PrivateRoute from "./components/PrivateRoute";
import Home from "./Hotels/pages/Home";
import Hotels from "./Hotels/pages/Hotels";
import HotelDetails from "./Hotels/pages/Hoteldetails/HotelDetails";
import BookingConfirmation from "./Hotels/pages/BookingConfirmation";
import HotelsBooking from "./Hotels/pages/HotelsBooking";
import ScrollToTop from "./Hotels/helper/ScrollToTop";
import ErrorBoundary from "./Hotels/components/ErrorBoundary";
import Visa from "./Visa/pages/Visa";
import ApplyVisaMain from "./Visa/pages/ApplyVisaMain";
import Congratulations from "./Visa/pages/Congratulations";
import CooperateLogin from "./CooperatePanel/CooperateLogin";
import CooperateProductions from "./CooperatePanel/CooperateProductions";
import CooperateProjects from "./CooperatePanel/CooperateProjects";
import CooperateLayout from "./CooperatePanel/CooperateLayout";
// import PaymentGatewayPage from "./pages/Flights/PaymentGatewayPage";
import CooperateFlightsBookingPage from "./CooperatePanel/CooperateFlightsBookingPage";
import CorperateImportPNR from "./CooperatePanel/CorperateImportPNR";
import CorperateFlightBookingProjectList from "./CooperatePanel/CorperateFlightBookingProjectList";
import CorperateImportPNRAddMarkUp from "./CooperatePanel/CorperateImportPNRAddMarkUp";
import TicketingSuccessforAgent from "./pages/TicketingSuccessforAgent";


const DefaultLayout = lazy(() => import("./layout/DefaultLayout.jsx"));
const UserLayout = lazy(() => import("./layout/UserLayout"));

function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => setLoading(false), 1000);
  }, []);
  const [showSummaryView, setShowSummaryView] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)

  return loading ? (
    <Loader />
  ) : (
    <>
      <Toaster
        position="top-right"
        reverseOrder={false}
        containerClassName="overflow-auto"
      />
      <ErrorBoundary>
        <ScrollToTop />
        <Routes>
          {/* Public Routes */}
          <Route index element={<LandingPage />} />
          <Route path="/corporate/login" element={<CooperateLogin />} />

          {/* Cooperate Routes */}
          <Route element={<CooperateLayout />}>
           <Route path="/corporate/productions" element={<CooperateProductions />} />
             <Route path="/corporate/projects" element={<CooperateProjects />} />
            <Route path="/corporate/projects/:productionId" element={<CooperateProjects />} />
             <Route path="/corporate/bookings/flights" element={<CooperateFlightsBookingPage />} />
              <Route path="/corporate/importPNR" element={<CorperateImportPNR />} />
            <Route path="/corporate/projects/:corperateProjectId/bookings" element={<CorperateFlightBookingProjectList />} />

          </Route>
          <Route path="/ticketSuccess" element={<TicketingSuccess />} />
          <Route path="/corporate/importPNR/addMarkUp/:searchRequestId" element={<CorperateImportPNRAddMarkUp />} />

          {/* <Route
            path="/payment-gateway"
            element={
              <PaymentGatewayPage
                setCurrentStep={setCurrentStep}
                setShowSummaryView={setShowSummaryView}
              />
            }
          /> */}
          {/* Protected Visa Routes */}
          <Route
            path="/agents/visa"
            element={
              <PrivateRoute>
                <Visa />
              </PrivateRoute>
            }
          />
          <Route
            path="/agents/visa/apply/:country"
            element={
              <PrivateRoute>
                <ApplyVisaMain />
              </PrivateRoute>
            }
          />
          <Route
            path="/agents/visa/congratulations"
            element={
              <PrivateRoute>
                <Congratulations />
              </PrivateRoute>
            }
          />

          {/* Protected Hotel Routes */}
          <Route
            path="/agents/hotels/home"
            element={
              <PrivateRoute>
                <Home />
              </PrivateRoute>
            }
          />
           {/* <Route path="/payment-gateway" element={<PaymentGatewayPage/>} /> */}
          <Route
            path="/agents/hotels/hotels"
            element={
              <PrivateRoute>
                <Hotels />
              </PrivateRoute>
            }
          />
          <Route
            path="/agents/hotels/hotels/:code"
            element={
              <PrivateRoute>
                <HotelDetails />
              </PrivateRoute>
            }
          />
          <Route
            path="/agents/hotels/booking-confirmation/:bookingId"
            element={
              <PrivateRoute>
                <BookingConfirmation />
              </PrivateRoute>
            }
          />
          <Route
            path="/agents/hotels/hotels-booking"
            element={
              <PrivateRoute>
                <HotelsBooking />
              </PrivateRoute>
            }
          />

          {/* Protected Flight Routes */}
          <Route path="/flightsfilteration" element={<FlightsFilteration />} />
          <Route path="/exchange-ticket" element={<ExchangeTicket />} />
          <Route path="/ticket-success" element={<TicketingSuccessforAgent />} />
          <Route path="/cancel-ticket" element={<CancelTicket />} />
          <Route path="/change-ticket" element={<ChangeTicket />} />

          {/* Protected Layout Routes */}
          <Route element={<PrivateRoute><DefaultLayout /></PrivateRoute>}>
            <Route path="/dashboard" element={<ECommerce />} />
            {routes1.map((route, index) => {
              const { path, component: Component } = route;
              return (
                <Route
                  key={index}
                  path={path}
                  element={
                    <Suspense fallback={<Loader />}>
                      <Component />
                    </Suspense>
                  }
                />
              );
            })}
          </Route>

          {/* Protected User Routes */}
          <Route element={<PrivateRoute><UserLayout /></PrivateRoute>}>
            {coreRoutes.map((route, index) => {
              const { path, component: Component } = route;
              return (
                <Route
                  key={index}
                  path={path}
                  element={
                    <Suspense fallback={<Loader />}>
                      <Component />
                    </Suspense>
                  }
                />
              );
            })}
          </Route>

          {/* Catch-all 404 Route */}
          <Route path="*" element={<div>404: Page Not Found</div>} />
        </Routes>
      </ErrorBoundary>
    </>
  );
}

export default App;

// import { Suspense, lazy, useEffect, useState } from "react";
// import { Route, Routes } from "react-router-dom";
// import { Toaster } from "react-hot-toast";

// import ECommerce from "./pages/Dashboard/ECommerce";
// import Loader from "./common/Loader";
// import coreRoutes from "./routes/index";
// import routes1 from './routes/index1'
// import LandingPage from "./pages/LandingPage";
// import FlightsFilteration from './pages/Flights/FlightFilteration';
// import ExchangeTicket from './pages/Flights/Exchange';
// import TicketingSuccess from './pages/TicketingSuccess';
// import CancelTicket from './pages/CancelTicket';
// import ChangeTicket from './pages/ChangeTicket';
// import PrivateRoute from "./components/PrivateRoute";

// const DefaultLayout = lazy(() => import("./layout/DefaultLayout"));
// const UserLayout = lazy(() => import("./layout/UserLayout"));


// function App() {
//   // const [loading, setLoading] = useState<boolean>(true);
//   const [loading, setLoading] = useState(true); // ✅ Correct (JavaScript syntax)

//   useEffect(() => {
//     setTimeout(() => setLoading(false), 1000);
//   }, []);

//   return loading ? (
//     <Loader />
//   ) : (
//     <>
//       <Toaster
//         position="top-right"
//         reverseOrder={false}
//         containerClassName="overflow-auto"
//       />
//       <Routes>
//         <Route index element={<LandingPage />} />
//         <Route path='/flightsfilteration' element={<FlightsFilteration/>} />
//         <Route path='/exchange-ticket' element={<ExchangeTicket/>}/>

//         <Route path="/ticket-success" element={<TicketingSuccess />} />
//         <Route path="/cancel-ticket" element={<CancelTicket />} />
//         <Route path="/change-ticket" element={<ChangeTicket />} />
//         <Route element={<DefaultLayout />}>
//           <Route path='/dashboard' element={<ECommerce />} />
//           {routes1.map((routes, index) => {
//             const { path, component: Component } = routes;
//             return (
//               <Route
//                 key={index} path={path}
//                 element={
//                   <Suspense fallback={<Loader />}>
//                     <Component />
//                   </Suspense>
//                 }
//               />
//             );
//           })} 
//         </Route>
//           <Route element={<UserLayout />}>
//             {coreRoutes.map((route, index) => {
//               const { path, component: Component } = route;
//               return (
//                 <Route
//                   key={index}
//                   path={path}
//                   element={
//                     <Suspense fallback={<Loader />}>
//                       <Component />
//                     </Suspense>
//                   }
//                 />
//               );
//             })}
//           </Route>


//       </Routes>
//     </>
//   );
// }

// export default App;