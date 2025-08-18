// 'use client'

// import React, { useEffect, useRef, useState } from 'react';
// import { NavLink, useLocation } from 'react-router-dom';
// import { LayoutDashboard, Calendar, Users, HeadphonesIcon, Settings, CreditCard, Plane, Hotel, Bus, Train, FileText, ChevronDown, Menu, X, Wallet, UserCheck, Phone, Upload, Info, Shield, DollarSign, Building } from 'lucide-react';
// import SidebarLinkGroup from './SidebarLinkGroup';

// const Sidebar = ({ sidebarOpen, setSidebarOpen }) => {
//   const location = useLocation();
//   const { pathname } = location;
//   const trigger = useRef(null);
//   const sidebar = useRef(null);
//   const storedSidebarExpanded = localStorage.getItem('sidebar-expanded');
//   const [sidebarExpanded, setSidebarExpanded] = useState(
//     storedSidebarExpanded === null ? false : storedSidebarExpanded === 'true'
//   );

//   useEffect(() => {
//     const clickHandler = ({ target }) => {
//       if (!sidebar.current || !trigger.current) return;
//       if (
//         !sidebarOpen ||
//         sidebar.current.contains(target) ||
//         trigger.current.contains(target)
//       )
//         return;
//       setSidebarOpen(false);
//     };
//     document.addEventListener('click', clickHandler);
//     return () => document.removeEventListener('click', clickHandler);
//   });

//   useEffect(() => {
//     const keyHandler = ({ keyCode }) => {
//       if (!sidebarOpen || keyCode !== 27) return;
//       setSidebarOpen(false);
//     };
//     document.addEventListener('keydown', keyHandler);
//     return () => document.removeEventListener('keydown', keyHandler);
//   });

//   useEffect(() => {
//     localStorage.setItem('sidebar-expanded', sidebarExpanded.toString());
//     if (sidebarExpanded) {
//       document.querySelector('body')?.classList.add('sidebar-expanded');
//     } else {
//       document.querySelector('body')?.classList.remove('sidebar-expanded');
//     }
//   }, [sidebarExpanded]);

//   return (
//     <aside
//       ref={sidebar}
//       className={`fixed left-0 top-0 z-50 flex h-screen w-72 flex-col overflow-y-auto bg-white duration-300 ease-in-out lg:static lg:translate-x-0 border-r border-gray-200 shadow-md ${
//         sidebarOpen ? 'translate-x-0' : '-translate-x-full'
//       }`}
//       style={{
//         msOverflowStyle: 'none',
//         scrollbarWidth: 'none',
//       }}
//     >
//       <style>
//         {`
//           aside::-webkit-scrollbar {
//             display: none;
//           }
//         `}
//       </style>
//       <div className="flex items-center justify-between gap-2 px-6 py-6 border-b border-gray-200">
//         <div className="flex items-center gap-3">
//           <div className="w-10 h-10 bg-orange-300 rounded-lg flex items-center justify-center shadow-md transition-transform hover:scale-105">
//             <Building className="w-6 h-6 text-gray-800" />
//           </div>
//           <div>
//             <h3 className="text-lg font-bold text-gray-800">Dashboard</h3>
//             <p className="text-xs text-gray-600">Agent Portal</p>
//           </div>
//         </div>
//         <button
//           ref={trigger}
//           onClick={() => setSidebarOpen(!sidebarOpen)}
//           aria-controls="sidebar"
//           aria-expanded={sidebarOpen}
//           className="block lg:hidden p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors duration-200"
//         >
//           {sidebarOpen ? (
//             <X className="w-5 h-5 text-orange-400" />
//           ) : (
//             <Menu className="w-5 h-5 text-orange-400" />
//           )}
//         </button>
//       </div>

//       <div
//         className="flex flex-col flex-1 overflow-y-auto"
//         style={{
//           msOverflowStyle: 'none',
//           scrollbarWidth: 'none',
//         }}
//       >
//         <style>
//           {`
//             .flex-1::-webkit-scrollbar {
//               display: none;
//             }
//           `}
//         </style>
//         <nav className="mt-6 px-4">
//           <div className="mb-8">
//             <h3 className="mb-4 ml-4 text-xs font-semibold text-gray-600 uppercase tracking-widest">
//               Main Menu
//             </h3>
//             <ul className="space-y-2">
//               <SidebarLinkGroup
//                 activeCondition={pathname === '/dashboard' || pathname.includes('dashboard')}
//               >
//                 {(handleClick, open) => (
//                   <React.Fragment>
//                     <NavLink
//                       to="#"
//                       className={`group flex items-center gap-3 rounded-lg py-3 px-4 font-medium transition-all duration-300 ease-in-out ${
//                         pathname === '/dashboard' || pathname.includes('dashboard')
//                           ? 'bg-gray-100 text-gray-800 shadow-md'
//                           : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800 hover:shadow-md'
//                       }`}
//                       onClick={(e) => {
//                         e.preventDefault();
//                         sidebarExpanded ? handleClick() : setSidebarExpanded(true);
//                       }}
//                     >
//                       <LayoutDashboard className="w-5 h-5 text-orange-400 transition-colors group-hover:text-orange-400" />
//                       <span>Dashboard</span>
//                       <ChevronDown className={`ml-auto w-4 h-4 text-orange-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
//                     </NavLink>
//                     <div className={`overflow-hidden transition-all duration-300 ${!open && 'hidden'}`}>
//                       <ul className="mt-2 ml-8 space-y-1">
//                         <li>
//                           <NavLink
//                             to="/dashboard"
//                             className={`block py-2 px-4 text-sm rounded-lg transition-all duration-200 ${
//                               pathname.includes('dashboard')
//                                 ? 'text-gray-800 bg-gray-200'
//                                 : 'text-gray-600 hover:text-gray-800 hover:bg-gray-200'
//                             }`}
//                           >
//                             Overview
//                           </NavLink>
//                         </li>
//                       </ul>
//                     </div>
//                   </React.Fragment>
//                 )}
//               </SidebarLinkGroup>

//               <SidebarLinkGroup
//                 activeCondition={pathname === '/my-bookings' || pathname.includes('my-bookings')}
//               >
//                 {(handleClick, open) => (
//                   <React.Fragment>
//                     <NavLink
//                       to="#"
//                       className={`group flex items-center gap-3 rounded-lg py-3 px-4 font-medium transition-all duration-300 ease-in-out ${
//                         pathname === '/my-bookings' || pathname.includes('my-bookings')
//                           ? 'bg-gray-100 text-gray-800 shadow-md'
//                           : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800 hover:shadow-md'
//                       }`}
//                       onClick={(e) => {
//                         e.preventDefault();
//                         sidebarExpanded ? handleClick() : setSidebarExpanded(true);
//                       }}
//                     >
//                       <Calendar className="w-5 h-5 text-orange-400 transition-colors group-hover:text-orange-400" />
//                       <span>My Bookings</span>
//                       <ChevronDown className={`ml-auto w-4 h-4 text-orange-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
//                     </NavLink>
//                     <div className={`overflow-hidden transition-all duration-300 ${!open && 'hidden'}`}>
//                       <ul className="mt-2 ml-8 space-y-1">
//                         <li>
//                           <NavLink
//                             to="/agents/hotels/my-booking"
//                             className={`block py-2 px-4 text-sm rounded-lg transition-all duration-200 ${
//                               pathname.includes('my-bookings/hotels')
//                                 ? 'text-gray-800 bg-gray-200'
//                                 : 'text-gray-600 hover:text-gray-800 hover:bg-gray-200'
//                             }`}
//                           >
//                             Hotels Booking
//                           </NavLink>
//                         </li>
//                         <li>
//                           <NavLink
//                             to="/agents/visabookings"
//                             className={`block py-2 px-4 text-sm rounded-lg transition-all duration-200 ${
//                               pathname.includes('visabookings')
//                                 ? 'text-gray-800 bg-gray-200'
//                                 : 'text-gray-600 hover:text-gray-800 hover:bg-gray-200'
//                             }`}
//                           >
//                             Visa Bookings
//                           </NavLink>
//                         </li>
//                       </ul>
//                     </div>
//                   </React.Fragment>
//                 )}
//               </SidebarLinkGroup>

//               <SidebarLinkGroup
//                 activeCondition={
//                   pathname === '/agents/hotels/customer' ||
//                   pathname.includes('customer') ||
//                   pathname.includes('group-customer')
//                 }
//               >
//                 {(handleClick, open) => (
//                   <React.Fragment>
//                     <NavLink
//                       to="#"
//                       className={`group flex items-center gap-3 rounded-lg py-3 px-4 font-medium transition-all duration-300 ease-in-out ${
//                         pathname === '/agents/hotels/customer' ||
//                         pathname.includes('customer') ||
//                         pathname.includes('group-customer')
//                           ? 'bg-gray-100 text-gray-800 shadow-md'
//                           : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800 hover:shadow-md'
//                       }`}
//                       onClick={(e) => {
//                         e.preventDefault();
//                         sidebarExpanded ? handleClick() : setSidebarExpanded(true);
//                       }}
//                     >
//                       <Users className="w-5 h-5 text-orange-400 transition-colors group-hover:text-orange-400" />
//                       <span>Customers</span>
//                       <ChevronDown className={`ml-auto w-4 h-4 text-orange-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
//                     </NavLink>
//                     <div className={`overflow-hidden transition-all duration-300 ${!open && 'hidden'}`}>
//                       <ul className="mt-2 ml-8 space-y-1">
//                         <li>
//                           <NavLink
//                             to="/agents/hotels/customer"
//                             className={`block py-2 px-4 text-sm rounded-lg transition-all duration-200 ${
//                               pathname.includes('customer') && !pathname.includes('group-customer')
//                                 ? 'text-gray-800 bg-gray-200'
//                                 : 'text-gray-600 hover:text-gray-800 hover:bg-gray-200'
//                             }`}
//                           >
//                             Hotels Customers
//                           </NavLink>
//                         </li>
//                         <li>
//                           <NavLink
//                             to="/agents/visa-customer"
//                             className={`block py-2 px-4 text-sm rounded-lg transition-all duration-200 ${
//                               pathname.includes('visa-customer')
//                                 ? 'text-gray-800 bg-gray-200'
//                                 : 'text-gray-600 hover:text-gray-800 hover:bg-gray-200'
//                             }`}
//                           >
//                             Visa Customer
//                           </NavLink>
//                         </li>
//                         <li>
//                           <NavLink
//                             to="/agents/hotels/group-customer"
//                             className={`block py-2 px-4 text-sm rounded-lg transition-all duration-200 ${
//                               pathname.includes('group-customer')
//                                 ? 'text-gray-800 bg-gray-200'
//                                 : 'text-gray-600 hover:text-gray-800 hover:bg-gray-200'
//                             }`}
//                           >
//                             Group Hotel Customers
//                           </NavLink>
//                         </li>
//                         <li>
//                           <NavLink
//                             to="/agents/visa-applicants"
//                             className={`block py-2 px-4 text-sm rounded-lg transition-all duration-200 ${
//                               pathname.includes('visa-applicants')
//                                 ? 'text-gray-800 bg-gray-200'
//                                 : 'text-gray-600 hover:text-gray-800 hover:bg-gray-200'
//                             }`}
//                           >
//                             Group Visa Customers
//                           </NavLink>
//                         </li>
//                       </ul>
//                     </div>
//                   </React.Fragment>
//                 )}
//               </SidebarLinkGroup>

//               <li>
//                 <NavLink
//                   to="/calendar"
//                   className={`group flex items-center gap-3 rounded-lg py-3 px-4 font-medium transition-all duration-300 ease-in-out ${
//                     pathname.includes('calendar')
//                       ? 'bg-gray-100 text-gray-800 shadow-md'
//                       : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800 hover:shadow-md'
//                   }`}
//                 >
//                   <Calendar className="w-5 h-5 text-orange-400 transition-colors group-hover:text-orange-400" />
//                   <span>Calendar</span>
//                 </NavLink>
//               </li>
//             </ul>
//           </div>

//           <div className="mb-8">
//             <h3 className="mb-4 ml-4 text-xs font-semibold text-gray-600 uppercase tracking-widest">
//               Services
//             </h3>
//             <ul className="space-y-2">
//               <SidebarLinkGroup
//                 activeCondition={pathname === '/services' || pathname.includes('services')}
//               >
//                 {(handleClick, open) => (
//                   <React.Fragment>
//                     <NavLink
//                       to="#"
//                       className={`group flex items-center gap-3 rounded-lg py-3 px-4 font-medium transition-all duration-300 ease-in-out ${
//                         pathname === '/services' || pathname.includes('services')
//                           ? 'bg-gray-100 text-gray-800 shadow-md'
//                           : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800 hover:shadow-md'
//                       }`}
//                       onClick={(e) => {
//                         e.preventDefault();
//                         sidebarExpanded ? handleClick() : setSidebarExpanded(true);
//                       }}
//                     >
//                       <Settings className="w-5 h-5 text-orange-400 transition-colors group-hover:text-orange-400" />
//                       <span>Services</span>
//                       <ChevronDown className={`ml-auto w-4 h-4 text-orange-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
//                     </NavLink>
//                     <div className={`overflow-hidden transition-all duration-300 ${!open && 'hidden'}`}>
//                       <ul className="mt-2 ml-8 space-y-1">
//                         <li>
//                           <NavLink
//                             to="/services/flights"
//                             target="_blank"
//                             className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
//                           >
//                             <Plane className="w-4 h-4 text-orange-400 transition-colors" />
//                             Flights
//                           </NavLink>
//                         </li>
//                         <li>
//                           <NavLink
//                             to="/agents/hotels/home"
//                             target="_blank"
//                             className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
//                           >
//                             <Hotel className="w-4 h-4 text-orange-400 transition-colors" />
//                             Hotels
//                           </NavLink>
//                         </li>
//                         <li>
//                           <NavLink
//                             to="/services/buses"
//                             target="_blank"
//                             className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
//                           >
//                             <Bus className="w-4 h-4 text-orange-400 transition-colors" />
//                             Buses
//                           </NavLink>
//                         </li>
//                         <li>
//                           <NavLink
//                             to="/services/trains"
//                             target="_blank"
//                             className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
//                           >
//                             <Train className="w-4 h-4 text-orange-400 transition-colors" />
//                             Trains
//                           </NavLink>
//                         </li>
//                         <li>
//                           <NavLink
//                             to="/services/cards"
//                             target="_blank"
//                             className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
//                           >
//                             <CreditCard className="w-4 h-4 text-orange-400 transition-colors" />
//                             Cards
//                           </NavLink>
//                         </li>
//                         <li>
//                           <NavLink
//                             to="/agents/visa"
//                             target="_blank"
//                             className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
//                           >
//                             <FileText className="w-4 h-4 text-orange-400 transition-colors" />
//                             Visa
//                           </NavLink>
//                         </li>
//                       </ul>
//                     </div>
//                   </React.Fragment>
//                 )}
//               </SidebarLinkGroup>
//             </ul>
//           </div>

//           <div className="mb-8">
//             <h3 className="mb-4 ml-4 text-xs font-semibold text-gray-600 uppercase tracking-widest">
//               Support
//             </h3>
//             <ul className="space-y-2">
//               <SidebarLinkGroup
//                 activeCondition={pathname === '/support' || pathname.includes('support')}
//               >
//                 {(handleClick, open) => (
//                   <React.Fragment>
//                     <NavLink
//                       to="#"
//                       className={`group flex items-center gap-3 rounded-lg py-3 px-4 font-medium transition-all duration-300 ease-in-out ${
//                         pathname === '/support' || pathname.includes('support')
//                           ? 'bg-gray-100 text-gray-800 shadow-md'
//                           : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800 hover:shadow-md'
//                       }`}
//                       onClick={(e) => {
//                         e.preventDefault();
//                         sidebarExpanded ? handleClick() : setSidebarExpanded(true);
//                       }}
//                     >
//                       <HeadphonesIcon className="w-5 h-5 text-orange-400 transition-colors group-hover:text-orange-400" />
//                       <span>Support</span>
//                       <ChevronDown className={`ml-auto w-4 h-4 text-orange-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
//                     </NavLink>
//                     <div className={`overflow-hidden transition-all duration-300 ${!open && 'hidden'}`}>
//                       <ul className="mt-2 ml-8 space-y-1">
//                         <li>
//                           <NavLink
//                             to="/support/agentCallBackSupport"
//                             className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
//                           >
//                             <Phone className="w-4 h-4 text-orange-400 transition-colors" />
//                             Call Back Support
//                           </NavLink>
//                         </li>
//                         <li>
//                           <NavLink
//                             to="/support/uploadAmount"
//                             className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
//                           >
//                             <Upload className="w-4 h-4 text-orange-400 transition-colors" />
//                             Upload Amount
//                           </NavLink>
//                         </li>
//                         <li>
//                           <NavLink
//                             to="/support/creditRequest"
//                             className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
//                           >
//                             <DollarSign className="w-4 h-4 text-orange-400 transition-colors" />
//                             Credit Request
//                           </NavLink>
//                         </li>
//                         <li>
//                           <NavLink
//                             to="/support/importPnr"
//                             className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
//                           >
//                             <FileText className="w-4 h-4 text-orange-400 transition-colors" />
//                             Import PNR
//                           </NavLink>
//                         </li>
//                         <li>
//                           <NavLink
//                             to="/support/escalationMatrix"
//                             className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
//                           >
//                             <Shield className="w-4 h-4 text-orange-400 transition-colors" />
//                             Escalation Matrix
//                           </NavLink>
//                         </li>
//                         <li>
//                           <NavLink
//                             to="/support/airlineInformation"
//                             className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
//                           >
//                             <Info className="w-4 h-4 text-orange-400 transition-colors" />
//                             Airline Information
//                           </NavLink>
//                         </li>
//                         <li>
//                           <NavLink
//                             to="/support/cancellationPolicy"
//                             className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
//                           >
//                             <FileText className="w-4 h-4 text-orange-400 transition-colors" />
//                             Cancellation Policy
//                           </NavLink>
//                         </li>
//                         <li>
//                           <NavLink
//                             to="/support/depositUpdate"
//                             className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
//                           >
//                             <Wallet className="w-4 h-4 text-orange-400 transition-colors" />
//                             Deposit Updates
//                           </NavLink>
//                         </li>
//                       </ul>
//                     </div>
//                   </React.Fragment>
//                 )}
//               </SidebarLinkGroup>
//             </ul>
//           </div>

//           <div className="mb-8">
//             <h3 className="mb-4 ml-4 text-xs font-semibold text-gray-600 uppercase tracking-widest">
//               Admin
//             </h3>
//             <ul className="space-y-2">
//               <SidebarLinkGroup
//                 activeCondition={pathname === '/admin' || pathname.includes('admin')}
//               >
//                 {(handleClick, open) => (
//                   <React.Fragment>
//                     <NavLink
//                       to="#"
//                       className={`group flex items-center gap-3 rounded-lg py-3 px-4 font-medium transition-all duration-300 ease-in-out ${
//                         pathname === '/admin' || pathname.includes('admin')
//                           ? 'bg-gray-100 text-gray-800 shadow-md'
//                           : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800 hover:shadow-md'
//                       }`}
//                       onClick={(e) => {
//                         e.preventDefault();
//                         sidebarExpanded ? handleClick() : setSidebarExpanded(true);
//                       }}
//                     >
//                       <UserCheck className="w-5 h-5 text-orange-400 transition-colors group-hover:text-orange-400" />
//                       <span>Admin</span>
//                       <ChevronDown className={`ml-auto w-4 h-4 text-orange-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
//                     </NavLink>
//                     <div className={`overflow-hidden transition-all duration-300 ${!open && 'hidden'}`}>
//                       <ul className="mt-2 ml-8 space-y-1">
//                         <li>
//                           <NavLink
//                             to="/admin/savecards"
//                             className="block py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
//                           >
//                             Credit/Debit Cards
//                           </NavLink>
//                         </li>
//                         <li>
//                           <NavLink
//                             to="/admin/addMarkupAfterBooking"
//                             className="block py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
//                           >
//                             Add Markup After Booking
//                           </NavLink>
//                         </li>
//                         <li>
//                           <NavLink
//                             to="/admin/setMarkup"
//                             className="block py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
//                           >
//                             Set Markup
//                           </NavLink>
//                         </li>
//                         <li>
//                           <NavLink
//                             to="/admin/showCommissionDetails"
//                             className="block py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
//                           >
//                             Show Commission Details
//                           </NavLink>
//                         </li>
//                         <li>
//                           <NavLink
//                             to="/admin/agentProfile"
//                             className="block py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
//                           >
//                             Profile
//                           </NavLink>
//                         </li>
//                       </ul>
//                     </div>
//                   </React.Fragment>
//                 )}
//               </SidebarLinkGroup>
//             </ul>
//           </div>
//         </nav>
//       </div>
//     </aside>
//   );
// };

// export default Sidebar;


'use client'

import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Calendar, Users, HeadphonesIcon, Settings, CreditCard, Plane, Hotel, Bus, Train, FileText, ChevronDown, Menu, X, Wallet, UserCheck, Phone, Upload, Info, Shield, DollarSign, Building } from 'lucide-react';
import SidebarLinkGroup from './SidebarLinkGroup';

const Sidebar = ({ sidebarOpen, setSidebarOpen }) => {
  const location = useLocation();
  const { pathname } = location;
  const trigger = useRef(null);
  const sidebar = useRef(null);
  const storedSidebarExpanded = localStorage.getItem('sidebar-expanded');
  const [sidebarExpanded, setSidebarExpanded] = useState(
    storedSidebarExpanded === null ? false : storedSidebarExpanded === 'true'
  );

  useEffect(() => {
    const clickHandler = ({ target }) => {
      if (!sidebar.current || !trigger.current) return;
      if (
        !sidebarOpen ||
        sidebar.current.contains(target) ||
        trigger.current.contains(target)
      )
        return;
      setSidebarOpen(false);
    };
    document.addEventListener('click', clickHandler);
    return () => document.removeEventListener('click', clickHandler);
  });

  useEffect(() => {
    const keyHandler = ({ keyCode }) => {
      if (!sidebarOpen || keyCode !== 27) return;
      setSidebarOpen(false);
    };
    document.addEventListener('keydown', keyHandler);
    return () => document.removeEventListener('keydown', keyHandler);
  });

  useEffect(() => {
    localStorage.setItem('sidebar-expanded', sidebarExpanded.toString());
    if (sidebarExpanded) {
      document.querySelector('body')?.classList.add('sidebar-expanded');
    } else {
      document.querySelector('body')?.classList.remove('sidebar-expanded');
    }
  }, [sidebarExpanded]);

  return (
    <aside
      ref={sidebar}
      className={`fixed left-0 top-0 z-50 flex h-screen w-72 flex-col overflow-y-auto bg-white duration-300 ease-in-out lg:static lg:translate-x-0 border-r border-gray-200 shadow-md ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
      style={{
        msOverflowStyle: 'none',
        scrollbarWidth: 'none',
      }}
    >
      <style>
        {`
          aside::-webkit-scrollbar {
            display: none;
          }
        `}
      </style>
      <div className="flex items-center justify-between gap-2 px-6 py-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-orange-300 rounded-lg flex items-center justify-center shadow-md transition-transform hover:scale-105">
            <Building className="w-6 h-6 text-gray-800" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-800">Dashboard</h3>
            <p className="text-xs text-gray-600">Agent Portal</p>
          </div>
        </div>
        <button
          ref={trigger}
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-controls="sidebar"
          aria-expanded={sidebarOpen}
          className="block lg:hidden p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors duration-200"
        >
          {sidebarOpen ? (
            <X className="w-5 h-5 text-orange-400" />
          ) : (
            <Menu className="w-5 h-5 text-orange-400" />
          )}
        </button>
      </div>

      <div
        className="flex flex-col flex-1 overflow-y-auto"
        style={{
          msOverflowStyle: 'none',
          scrollbarWidth: 'none',
        }}
      >
        <style>
          {`
            .flex-1::-webkit-scrollbar {
              display: none;
            }
          `}
        </style>
        <nav className="mt-6 px-4">
          <div className="mb-8">
            <h3 className="mb-4 ml-4 text-xs font-semibold text-gray-600 uppercase tracking-widest">
              Main Menu
            </h3>
            <ul className="space-y-2">
              <SidebarLinkGroup
                activeCondition={pathname === '/dashboard' || pathname.includes('dashboard')}
              >
                {(handleClick, open) => (
                  <React.Fragment>
                    <NavLink
                      to="#"
                      className={`group flex items-center gap-3 rounded-lg py-3 px-4 font-medium transition-all duration-300 ease-in-out ${
                        pathname === '/dashboard' || pathname.includes('dashboard')
                          ? 'bg-gray-100 text-gray-800 shadow-md'
                          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800 hover:shadow-md'
                      }`}
                      onClick={(e) => {
                        e.preventDefault();
                        sidebarExpanded ? handleClick() : setSidebarExpanded(true);
                      }}
                    >
                      <LayoutDashboard className="w-5 h-5 text-orange-400 transition-colors group-hover:text-orange-400" />
                      <span>Dashboard</span>
                      <ChevronDown className={`ml-auto w-4 h-4 text-orange-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
                    </NavLink>
                    <div className={`overflow-hidden transition-all duration-300 ${!open && 'hidden'}`}>
                      <ul className="mt-2 ml-8 space-y-1">
                        <li>
                          <NavLink
                            to="/dashboard"
                            className={`block py-2 px-4 text-sm rounded-lg transition-all duration-200 ${
                              pathname.includes('dashboard')
                                ? 'text-gray-800 bg-gray-200'
                                : 'text-gray-600 hover:text-gray-800 hover:bg-gray-200'
                            }`}
                          >
                            Overview
                          </NavLink>
                        </li>
                      </ul>
                    </div>
                  </React.Fragment>
                )}
              </SidebarLinkGroup>

              <SidebarLinkGroup
                activeCondition={pathname === '/my-bookings' || pathname.includes('my-bookings')}
              >
                {(handleClick, open) => (
                  <React.Fragment>
                    <NavLink
                      to="#"
                      className={`group flex items-center gap-3 rounded-lg py-3 px-4 font-medium transition-all duration-300 ease-in-out ${
                        pathname === '/my-bookings' || pathname.includes('my-bookings')
                          ? 'bg-gray-100 text-gray-800 shadow-md'
                          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800 hover:shadow-md'
                      }`}
                      onClick={(e) => {
                        e.preventDefault();
                        sidebarExpanded ? handleClick() : setSidebarExpanded(true);
                      }}
                    >
                      <Calendar className="w-5 h-5 text-orange-400 transition-colors group-hover:text-orange-400" />
                      <span>My Bookings</span>
                      <ChevronDown className={`ml-auto w-4 h-4 text-orange-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
                    </NavLink>
                    <div className={`overflow-hidden transition-all duration-300 ${!open && 'hidden'}`}>
                      <ul className="mt-2 ml-8 space-y-1">
                        <li>
                          <NavLink
                            to="/agents/hotels/my-booking"
                            className={`block py-2 px-4 text-sm rounded-lg transition-all duration-200 ${
                              pathname.includes('my-bookings/hotels')
                                ? 'text-gray-800 bg-gray-200'
                                : 'text-gray-600 hover:text-gray-800 hover:bg-gray-200'
                            }`}
                          >
                            Hotels Booking
                          </NavLink>
                        </li>
                        <li>
                          <NavLink
                            to="/agents/visabookings"
                            className={`block py-2 px-4 text-sm rounded-lg transition-all duration-200 ${
                              pathname.includes('visabookings')
                                ? 'text-gray-800 bg-gray-200'
                                : 'text-gray-600 hover:text-gray-800 hover:bg-gray-200'
                            }`}
                          >
                            Visa Bookings
                          </NavLink>
                        </li>
                            <li>
                          <NavLink
                            to="/bookings/flights"
                            className={`block py-2 px-4 text-sm rounded-lg transition-all duration-200 ${
                              pathname.includes('visabookings')
                                ? 'text-gray-800 bg-gray-200'
                                : 'text-gray-600 hover:text-gray-800 hover:bg-gray-200'
                            }`}
                          >
                            Flights Bookings
                          </NavLink>
                        </li>
                      </ul>
                    </div>
                  </React.Fragment>
                )}
              </SidebarLinkGroup>

              <SidebarLinkGroup
                activeCondition={
                  pathname === '/agents/hotels/customer' ||
                  pathname.includes('customer') ||
                  pathname.includes('group-customer')
                }
              >
                {(handleClick, open) => (
                  <React.Fragment>
                    <NavLink
                      to="#"
                      className={`group flex items-center gap-3 rounded-lg py-3 px-4 font-medium transition-all duration-300 ease-in-out ${
                        pathname === '/agents/hotels/customer' ||
                        pathname.includes('customer') ||
                        pathname.includes('group-customer')
                          ? 'bg-gray-100 text-gray-800 shadow-md'
                          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800 hover:shadow-md'
                      }`}
                      onClick={(e) => {
                        e.preventDefault();
                        sidebarExpanded ? handleClick() : setSidebarExpanded(true);
                      }}
                    >
                      <Users className="w-5 h-5 text-orange-400 transition-colors group-hover:text-orange-400" />
                      <span>Customers</span>
                      <ChevronDown className={`ml-auto w-4 h-4 text-orange-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
                    </NavLink>
                    <div className={`overflow-hidden transition-all duration-300 ${!open && 'hidden'}`}>
                      <ul className="mt-2 ml-8 space-y-1">
                        <li>
                          <NavLink
                            to="/agents/hotels/customer"
                            className={`block py-2 px-4 text-sm rounded-lg transition-all duration-200 ${
                              pathname.includes('customer') && !pathname.includes('group-customer')
                                ? 'text-gray-800 bg-gray-200'
                                : 'text-gray-600 hover:text-gray-800 hover:bg-gray-200'
                            }`}
                          >
                            Hotels Customers
                          </NavLink>
                        </li>
                        <li>
                          <NavLink
                            to="/agents/visa-customer"
                            className={`block py-2 px-4 text-sm rounded-lg transition-all duration-200 ${
                              pathname.includes('visa-customer')
                                ? 'text-gray-800 bg-gray-200'
                                : 'text-gray-600 hover:text-gray-800 hover:bg-gray-200'
                            }`}
                          >
                            Visa Customer
                          </NavLink>
                        </li>
                        <li>
                          <NavLink
                            to="/agents/hotels/group-customer"
                            className={`block py-2 px-4 text-sm rounded-lg transition-all duration-200 ${
                              pathname.includes('group-customer')
                                ? 'text-gray-800 bg-gray-200'
                                : 'text-gray-600 hover:text-gray-800 hover:bg-gray-200'
                            }`}
                          >
                            Group Hotel Customers
                          </NavLink>
                        </li>
                        <li>
                          <NavLink
                            to="/agents/visa-applicants"
                            className={`block py-2 px-4 text-sm rounded-lg transition-all duration-200 ${
                              pathname.includes('visa-applicants')
                                ? 'text-gray-800 bg-gray-200'
                                : 'text-gray-600 hover:text-gray-800 hover:bg-gray-200'
                            }`}
                          >
                            Group Visa Customers
                          </NavLink>
                        </li>
                      </ul>
                    </div>
                  </React.Fragment>
                )}
              </SidebarLinkGroup>

              <li>
                <NavLink
                  to="/calendar"
                  className={`group flex items-center gap-3 rounded-lg py-3 px-4 font-medium transition-all duration-300 ease-in-out ${
                    pathname.includes('calendar')
                      ? 'bg-gray-100 text-gray-800 shadow-md'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800 hover:shadow-md'
                  }`}
                >
                  <Calendar className="w-5 h-5 text-orange-400 transition-colors group-hover:text-orange-400" />
                  <span>Calendar</span>
                </NavLink>
              </li>
            </ul>
          </div>

          <div className="mb-8">
            <h3 className="mb-4 ml-4 text-xs font-semibold text-gray-600 uppercase tracking-widest">
              Services
            </h3>
            <ul className="space-y-2">
              <SidebarLinkGroup
                activeCondition={pathname === '/services' || pathname.includes('services')}
              >
                {(handleClick, open) => (
                  <React.Fragment>
                    <NavLink
                      to="#"
                      className={`group flex items-center gap-3 rounded-lg py-3 px-4 font-medium transition-all duration-300 ease-in-out ${
                        pathname === '/services' || pathname.includes('services')
                          ? 'bg-gray-100 text-gray-800 shadow-md'
                          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800 hover:shadow-md'
                      }`}
                      onClick={(e) => {
                        e.preventDefault();
                        sidebarExpanded ? handleClick() : setSidebarExpanded(true);
                      }}
                    >
                      <Settings className="w-5 h-5 text-orange-400 transition-colors group-hover:text-orange-400" />
                      <span>Services</span>
                      <ChevronDown className={`ml-auto w-4 h-4 text-orange-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
                    </NavLink>
                    <div className={`overflow-hidden transition-all duration-300 ${!open && 'hidden'}`}>
                      <ul className="mt-2 ml-8 space-y-1">
                        <li>
                          <NavLink
                            to="/services/flights"
                            target="_blank"
                            className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
                          >
                            <Plane className="w-4 h-4 text-orange-400 transition-colors" />
                            Flights
                          </NavLink>
                        </li>
                        <li>
                          <NavLink
                            to="/agents/hotels/home"
                            target="_blank"
                            className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
                          >
                            <Hotel className="w-4 h-4 text-orange-400 transition-colors" />
                            Hotels
                          </NavLink>
                        </li>
                        <li>
                          <NavLink
                            to="/services/buses"
                            target="_blank"
                            className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
                          >
                            <Bus className="w-4 h-4 text-orange-400 transition-colors" />
                            Buses
                          </NavLink>
                        </li>
                        <li>
                          <NavLink
                            to="/services/trains"
                            target="_blank"
                            className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
                          >
                            <Train className="w-4 h-4 text-orange-400 transition-colors" />
                            Trains
                          </NavLink>
                        </li>
                        <li>
                          <NavLink
                            to="/services/cards"
                            target="_blank"
                            className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
                          >
                            <CreditCard className="w-4 h-4 text-orange-400 transition-colors" />
                            Cards
                          </NavLink>
                        </li>
                        <li>
                          <NavLink
                            to="/agents/visa"
                            target="_blank"
                            className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
                          >
                            <FileText className="w-4 h-4 text-orange-400 transition-colors" />
                            Visa
                          </NavLink>
                        </li>
                      </ul>
                    </div>
                  </React.Fragment>
                )}
              </SidebarLinkGroup>
            </ul>
          </div>

          <div className="mb-8">
            <h3 className="mb-4 ml-4 text-xs font-semibold text-gray-600 uppercase tracking-widest">
              Support
            </h3>
            <ul className="space-y-2">
              <SidebarLinkGroup
                activeCondition={pathname === '/support' || pathname.includes('support')}
              >
                {(handleClick, open) => (
                  <React.Fragment>
                    <NavLink
                      to="#"
                      className={`group flex items-center gap-3 rounded-lg py-3 px-4 font-medium transition-all duration-300 ease-in-out ${
                        pathname === '/support' || pathname.includes('support')
                          ? 'bg-gray-100 text-gray-800 shadow-md'
                          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800 hover:shadow-md'
                      }`}
                      onClick={(e) => {
                        e.preventDefault();
                        sidebarExpanded ? handleClick() : setSidebarExpanded(true);
                      }}
                    >
                      <HeadphonesIcon className="w-5 h-5 text-orange-400 transition-colors group-hover:text-orange-400" />
                      <span>Support</span>
                      <ChevronDown className={`ml-auto w-4 h-4 text-orange-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
                    </NavLink>
                    <div className={`overflow-hidden transition-all duration-300 ${!open && 'hidden'}`}>
                      <ul className="mt-2 ml-8 space-y-1">
                        <li>
                          <NavLink
                            to="/support/agentCallBackSupport"
                            className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
                          >
                            <Phone className="w-4 h-4 text-orange-400 transition-colors" />
                            Call Back Support
                          </NavLink>
                        </li>
                        <li>
                          <NavLink
                            to="/support/uploadAmount"
                            className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
                          >
                            <Upload className="w-4 h-4 text-orange-400 transition-colors" />
                            Upload Amount
                          </NavLink>
                        </li>
                        <li>
                          <NavLink
                            to="/support/creditRequest"
                            className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
                          >
                            <DollarSign className="w-4 h-4 text-orange-400 transition-colors" />
                            Credit Request
                          </NavLink>
                        </li>
                        <li>
                          <NavLink
                            to="/support/importPnr"
                            className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
                          >
                            <FileText className="w-4 h-4 text-orange-400 transition-colors" />
                            Import PNR
                          </NavLink>
                        </li>
                        <li>
                          <NavLink
                            to="/support/escalationMatrix"
                            className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
                          >
                            <Shield className="w-4 h-4 text-orange-400 transition-colors" />
                            Escalation Matrix
                          </NavLink>
                        </li>
                        <li>
                          <NavLink
                            to="/support/airlineInformation"
                            className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
                          >
                            <Info className="w-4 h-4 text-orange-400 transition-colors" />
                            Airline Information
                          </NavLink>
                        </li>
                        <li>
                          <NavLink
                            to="/support/cancellationPolicy"
                            className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
                          >
                            <FileText className="w-4 h-4 text-orange-400 transition-colors" />
                            Cancellation Policy
                          </NavLink>
                        </li>
                        <li>
                          <NavLink
                            to="/support/depositUpdate"
                            className="flex items-center gap-2 py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
                          >
                            <Wallet className="w-4 h-4 text-orange-400 transition-colors" />
                            Deposit Updates
                          </NavLink>
                        </li>
                      </ul>
                    </div>
                  </React.Fragment>
                )}
              </SidebarLinkGroup>
            </ul>
          </div>

          <div className="mb-8">
            <h3 className="mb-4 ml-4 text-xs font-semibold text-gray-600 uppercase tracking-widest">
              Admin
            </h3>
            <ul className="space-y-2">
              <SidebarLinkGroup
                activeCondition={pathname === '/admin' || pathname.includes('admin')}
              >
                {(handleClick, open) => (
                  <React.Fragment>
                    <NavLink
                      to="#"
                      className={`group flex items-center gap-3 rounded-lg py-3 px-4 font-medium transition-all duration-300 ease-in-out ${
                        pathname === '/admin' || pathname.includes('admin')
                          ? 'bg-gray-100 text-gray-800 shadow-md'
                          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800 hover:shadow-md'
                      }`}
                      onClick={(e) => {
                        e.preventDefault();
                        sidebarExpanded ? handleClick() : setSidebarExpanded(true);
                      }}
                    >
                      <UserCheck className="w-5 h-5 text-orange-400 transition-colors group-hover:text-orange-400" />
                      <span>Admin</span>
                      <ChevronDown className={`ml-auto w-4 h-4 text-orange-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
                    </NavLink>
                    <div className={`overflow-hidden transition-all duration-300 ${!open && 'hidden'}`}>
                      <ul className="mt-2 ml-8 space-y-1">
                        <li>
                          <NavLink
                            to="/admin/savecards"
                            className="block py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
                          >
                            Credit/Debit Cards
                          </NavLink>
                        </li>
                        <li>
                          <NavLink
                            to="/admin/addMarkupAfterBooking"
                            className="block py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
                          >
                            Add Markup After Booking
                          </NavLink>
                        </li>
                        <li>
                          <NavLink
                            to="/admin/setMarkup"
                            className="block py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
                          >
                            Set Markup
                          </NavLink>
                        </li>
                        <li>
                          <NavLink
                            to="/admin/showCommissionDetails"
                            className="block py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
                          >
                            Show Commission Details
                          </NavLink>
                        </li>
                        <li>
                          <NavLink
                            to="/admin/agentProfile"
                            className="block py-2 px-4 text-sm rounded-lg transition-all duration-200 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
                          >
                            Profile
                          </NavLink>
                        </li>
                      </ul>
                    </div>
                  </React.Fragment>
                )}
              </SidebarLinkGroup>
            </ul>
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;