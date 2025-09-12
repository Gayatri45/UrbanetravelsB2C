import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Film, FolderKanban, Hotel, FileText, Plane, Building, Menu, X, ChevronDown, Settings, BookOpen } from 'lucide-react';
import SidebarLinkGroup from '../components/SidebarLinkGroup';

const corporateSidebar = ({ sidebarOpen, setSidebarOpen }) => {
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

  useEffect(() =>{
    const staffInfo = JSON.parse(localStorage.getItem("staffInfo") || "{}");
      const payload = {
        staffInfo,
      };
      console.log(payload);
      sessionStorage.setItem("bookingContext", JSON.stringify(payload));
  })

  return (
    <aside
      ref={sidebar}
      className={`fixed left-0 top-0 z-50 flex h-screen w-80 flex-col overflow-y-auto bg-white/95 backdrop-blur-xl duration-300 ease-in-out lg:static lg:translate-x-0 border-r border-indigo-100 shadow-lg ${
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
      
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-6 py-8 border-b border-indigo-100 bg-gradient-to-r from-indigo-600 to-indigo-700">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-105 hover:bg-white/30">
            <Building className="w-7 h-7 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Urbane Travels</h3>
            <p className="text-xs text-indigo-200">Corporate Portal</p>
          </div>
        </div>
        <button
          ref={trigger}
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-controls="sidebar"
          aria-expanded={sidebarOpen}
          className="block lg:hidden p-2 rounded-xl bg-white/20 hover:bg-white/30 transition-all duration-200 backdrop-blur-sm"
        >
          {sidebarOpen ? (
            <X className="w-5 h-5 text-white" />
          ) : (
            <Menu className="w-5 h-5 text-white" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <div className="flex flex-col flex-1 overflow-y-auto bg-gradient-to-b from-white to-indigo-50/30">
        <nav className="mt-8 px-6">
          <div className="mb-8">
            <h3 className="mb-6 ml-2 text-xs font-bold text-indigo-400 uppercase tracking-widest">
              Main Menu
            </h3>
            <ul className="space-y-3">
              <li>
                <NavLink
                  to="/corporate/productions"
                  className={({ isActive }) =>
                    `group flex items-center gap-4 rounded-2xl py-4 px-5 font-semibold transition-all duration-300 ease-in-out transform hover:scale-[1.02] ${
                      isActive
                        ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-xl shadow-indigo-200'
                        : 'text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 hover:shadow-lg'
                    }`
                  }
                >
                  <div className={`p-2 rounded-xl transition-all duration-300 ${
                    pathname === '/corporate/productions' 
                      ? 'bg-white/20' 
                      : 'bg-indigo-100 group-hover:bg-indigo-200'
                  }`}>
                    <Film className="w-5 h-5" />
                  </div>
                  <span>My Productions</span>
                </NavLink>
              </li>
              
              <li>
                <NavLink
                  to="/corporate/projects"
                  className={({ isActive }) =>
                    `group flex items-center gap-4 rounded-2xl py-4 px-5 font-semibold transition-all duration-300 ease-in-out transform hover:scale-[1.02] ${
                      isActive
                        ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-xl shadow-indigo-200'
                        : 'text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 hover:shadow-lg'
                    }`
                  }
                >
                  <div className={`p-2 rounded-xl transition-all duration-300 ${
                    pathname === '/corporate/projects' 
                      ? 'bg-white/20' 
                      : 'bg-indigo-100 group-hover:bg-indigo-200'
                  }`}>
                    <FolderKanban className="w-5 h-5" />
                  </div>
                  <span>Projects</span>
                </NavLink>
              </li>

              {/* Services Dropdown */}
              <SidebarLinkGroup
                activeCondition={pathname.includes('/services') || pathname.includes('/agents/hotels') || pathname.includes('/agents/visa')}
              >
                {(handleClick, open) => (
                  <React.Fragment>
                    <NavLink
                      to="#"
                      className={`group flex items-center gap-4 rounded-2xl py-4 px-5 font-semibold transition-all duration-300 ease-in-out transform hover:scale-[1.02] ${
                        pathname.includes('/services') || pathname.includes('/agents/hotels') || pathname.includes('/agents/visa')
                          ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-xl shadow-indigo-200'
                          : 'text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 hover:shadow-lg'
                      }`}
                      onClick={(e) => {
                        e.preventDefault();
                        sidebarExpanded ? handleClick() : setSidebarExpanded(true);
                      }}
                    >
                      <div className={`p-2 rounded-xl transition-all duration-300 ${
                        pathname.includes('/services') || pathname.includes('/agents/hotels') || pathname.includes('/agents/visa')
                          ? 'bg-white/20' 
                          : 'bg-indigo-100 group-hover:bg-indigo-200'
                      }`}>
                        <Settings className="w-5 h-5" />
                      </div>
                      <span>Services</span>
                      <ChevronDown className={`ml-auto w-4 h-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
                    </NavLink>
                    <div className={`overflow-hidden transition-all duration-300 ${!open && 'hidden'}`}>
                      <ul className="mt-3 ml-6 space-y-2">
                        <li>
                          <NavLink
                            to="/agents/hotels/home"
                            target="_blank"
                            className="flex items-center gap-3 py-3 px-4 text-sm rounded-xl transition-all duration-200 text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 hover:shadow-md transform hover:translate-x-1"
                          >
                            <div className="p-1.5 rounded-lg bg-indigo-100">
                              <Hotel className="w-4 h-4 text-indigo-600" />
                            </div>
                            Hotels
                          </NavLink>
                        </li>
                        <li>
                          <NavLink
                            to="/agents/visa"
                            target="_blank"
                            className="flex items-center gap-3 py-3 px-4 text-sm rounded-xl transition-all duration-200 text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 hover:shadow-md transform hover:translate-x-1"
                          >
                            <div className="p-1.5 rounded-lg bg-indigo-100">
                              <FileText className="w-4 h-4 text-indigo-600" />
                            </div>
                            Visa
                          </NavLink>
                        </li>
                        <li>
                          <NavLink
                            to="/services/flights"
                            target="_blank"
                            className="flex items-center gap-3 py-3 px-4 text-sm rounded-xl transition-all duration-200 text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 hover:shadow-md transform hover:translate-x-1"
                          >
                            <div className="p-1.5 rounded-lg bg-indigo-100">
                              <Plane className="w-4 h-4 text-indigo-600" />
                            </div>
                            Flights
                          </NavLink>
                        </li>
                      </ul>
                    </div>
                  </React.Fragment>
                )}
              </SidebarLinkGroup>
              {/* Services Dropdown */}
              {/* <SidebarLinkGroup
                activeCondition={
                  pathname.includes('/services') || pathname.includes('/agents/hotels') || pathname.includes('/agents/visa')
                }
              >
                {(handleClick, open) => (
                  <React.Fragment>
                    <NavLink
                      to="#"
                      className={`group flex items-center gap-4 rounded-2xl py-4 px-5 font-semibold transition-all duration-300 ease-in-out transform hover:scale-[1.02] ${
                        pathname.includes('/services') || pathname.includes('/agents/hotels') || pathname.includes('/agents/visa')
                          ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-xl shadow-indigo-200'
                          : 'text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 hover:shadow-lg'
                      }`}
                      onClick={(e) => {
                        e.preventDefault();
                        setBookingContext(); // 🔥 set context when Services clicked
                        sidebarExpanded ? handleClick() : setSidebarExpanded(true);
                      }}
                    >
                      <div
                        className={`p-2 rounded-xl transition-all duration-300 ${
                          pathname.includes('/services') || pathname.includes('/agents/hotels') || pathname.includes('/agents/visa')
                            ? 'bg-white/20'
                            : 'bg-indigo-100 group-hover:bg-indigo-200'
                        }`}
                      >
                        <Settings className="w-5 h-5" />
                      </div>
                      <span>Services</span>
                      <ChevronDown
                        className={`ml-auto w-4 h-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
                      />
                    </NavLink>
                    <div className={`overflow-hidden transition-all duration-300 ${!open && 'hidden'}`}>
                      <ul className="mt-3 ml-6 space-y-2">                   
                        <li>
                          <NavLink
                            to="/agents/hotels/home"
                            target="_blank"
                            className="flex items-center gap-3 py-3 px-4 text-sm rounded-xl transition-all duration-200 text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 hover:shadow-md transform hover:translate-x-1"
                          >
                            <div className="p-1.5 rounded-lg bg-indigo-100">
                              <Hotel className="w-4 h-4 text-indigo-600" />
                            </div>
                            Hotels
                          </NavLink>
                        </li>

                        <li>
                          <NavLink
                            to="/agents/visa"
                            target="_blank"
                            className="flex items-center gap-3 py-3 px-4 text-sm rounded-xl transition-all duration-200 text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 hover:shadow-md transform hover:translate-x-1"
                          >
                            <div className="p-1.5 rounded-lg bg-indigo-100">
                              <FileText className="w-4 h-4 text-indigo-600" />
                            </div>
                            Visa
                          </NavLink>
                        </li>

                        <li>
                          <NavLink
                            to="/services/flights"
                            target="_blank"
                            onClick={setBookingContext} // 🔥 set context when Flights clicked
                            className="flex items-center gap-3 py-3 px-4 text-sm rounded-xl transition-all duration-200 text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 hover:shadow-md transform hover:translate-x-1"
                          >
                            <div className="p-1.5 rounded-lg bg-indigo-100">
                              <Plane className="w-4 h-4 text-indigo-600" />
                            </div>
                            Flights
                          </NavLink>
                        </li>
                      </ul>
                    </div>
                  </React.Fragment>
                )}
              </SidebarLinkGroup> */}


              {/* Bookings Dropdown */}
              <SidebarLinkGroup
                activeCondition={pathname.includes('/corporate/bookings')}
              >
                {(handleClick, open) => (
                  <React.Fragment>
                    <NavLink
                      to="#"
                      className={`group flex items-center gap-4 rounded-2xl py-4 px-5 font-semibold transition-all duration-300 ease-in-out transform hover:scale-[1.02] ${
                        pathname.includes('/corporate/bookings')
                          ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-xl shadow-indigo-200'
                          : 'text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 hover:shadow-lg'
                      }`}
                      onClick={(e) => {
                        e.preventDefault();
                        sidebarExpanded ? handleClick() : setSidebarExpanded(true);
                      }}
                    >
                      <div className={`p-2 rounded-xl transition-all duration-300 ${
                        pathname.includes('/corporate/bookings')
                          ? 'bg-white/20' 
                          : 'bg-indigo-100 group-hover:bg-indigo-200'
                      }`}>
                        <BookOpen className="w-5 h-5" />
                      </div>
                      <span>Bookings</span>
                      <ChevronDown className={`ml-auto w-4 h-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
                    </NavLink>
                    <div className={`overflow-hidden transition-all duration-300 ${!open && 'hidden'}`}>
                      <ul className="mt-3 ml-6 space-y-2">
                        <li>
                          <NavLink
                            to="/corporate/bookings/hotels"
                            className="flex items-center gap-3 py-3 px-4 text-sm rounded-xl transition-all duration-200 text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 hover:shadow-md transform hover:translate-x-1"
                          >
                            <div className="p-1.5 rounded-lg bg-indigo-100">
                              <Hotel className="w-4 h-4 text-indigo-600" />
                            </div>
                            Hotel Bookings
                          </NavLink>
                        </li>
                        <li>
                          <NavLink
                            to="/corporate/bookings/visa"
                            className="flex items-center gap-3 py-3 px-4 text-sm rounded-xl transition-all duration-200 text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 hover:shadow-md transform hover:translate-x-1"
                          >
                            <div className="p-1.5 rounded-lg bg-indigo-100">
                              <FileText className="w-4 h-4 text-indigo-600" />
                            </div>
                            Visa Bookings
                          </NavLink>
                        </li>
                        <li>
                          <NavLink
                            to="/corporate/bookings/flights"
                            className="flex items-center gap-3 py-3 px-4 text-sm rounded-xl transition-all duration-200 text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 hover:shadow-md transform hover:translate-x-1"
                          >
                            <div className="p-1.5 rounded-lg bg-indigo-100">
                              <Plane className="w-4 h-4 text-indigo-600" />
                            </div>
                            Flight Bookings
                          </NavLink>
                        </li>
                      </ul>
                    </div>
                  </React.Fragment>
                )}
              </SidebarLinkGroup>

               <li>
                <NavLink
                  to="/corporate/importPNR"
                  className={({ isActive }) =>
                    `group flex items-center gap-4 rounded-2xl py-4 px-5 font-semibold transition-all duration-300 ease-in-out transform hover:scale-[1.02] ${
                      isActive
                        ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-xl shadow-indigo-200'
                        : 'text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 hover:shadow-lg'
                    }`
                  }
                >
                  <div className={`p-2 rounded-xl transition-all duration-300 ${
                    pathname === '/corporate/importPNR' 
                      ? 'bg-white/20' 
                      : 'bg-indigo-100 group-hover:bg-indigo-200'
                  }`}>
                    <Film className="w-5 h-5" />
                  </div>
                  <span>Import PNRs</span>
                </NavLink>
              </li>
            
            </ul>
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default corporateSidebar;
