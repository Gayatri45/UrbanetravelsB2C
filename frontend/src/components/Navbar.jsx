import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, Menu, X, Plane, Hotel, Train, Bus, Car, FileText, LogOut, DollarSign, Receipt, User } from "lucide-react";
import logo from '../assets/logo.png';

// Account Info Component
function AccountInfo() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const [agentInfo, setAgentInfo] = useState(null);
  const [cooperateInfo, setcooperateInfo] = useState(null);
  const [currentAmount, setCurrentAmount] = useState(null);
  const userRole = localStorage.getItem("userRole");

  useEffect(() => {
    const storedAgentInfo = localStorage.getItem("agentInfo");
    const storedcooperateInfo = localStorage.getItem("cooperateInfo");
    if (storedAgentInfo || storedcooperateInfo) {
      const parsedAgentInfo = JSON.parse(storedAgentInfo);
      const parsedcooperateInfo = JSON.parse(storedcooperateInfo);
      if (userRole === "agent") {
        setAgentInfo(parsedAgentInfo);
        setCurrentAmount(parsedAgentInfo.amount || 0);
      } else if (userRole === "cooperate") {
        setcooperateInfo(parsedcooperateInfo);
      }
    }
  }, [userRole]);

  const handleLogout = () => {
    console.log("Logging out...");
    localStorage.removeItem("userRole");
    localStorage.removeItem("agentInfo");
    navigate("/");
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 rounded-full bg-white px-4 py-2 text-sm font-medium text-orange-600 shadow-md hover:bg-orange-50 transition-all duration-300 focus:outline-none"
      >
        <div className="flex items-center gap-2">
          <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
            <span className="text-orange-600 text-sm font-bold">
              {userRole === "agent" 
                ? agentInfo?.orgName?.charAt(0).toUpperCase() || "U"
                : cooperateInfo?.name?.charAt(0).toUpperCase() || "S"}
            </span>
          </div>
          <div className="text-left">
            <p className="text-sm font-semibold">
              {userRole === "agent"
                ? agentInfo?.orgName?.toUpperCase() || "URBANE TRAVEL"
                : cooperateInfo?.name?.toUpperCase() || "cooperate"}
            </p>
            <p className="text-xs text-orange-500">
              {userRole === "agent"
                ? agentInfo?.email || "contact@urbanetravel.com"
                : cooperateInfo?.email || "cooperate@urbanetravel.com"}
            </p>
          </div>
        </div>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-20 mt-2 w-64 rounded-xl bg-white shadow-2xl ring-1 ring-orange-100 overflow-hidden">
          {userRole === "agent" && (
            <div className="p-4 border-b border-orange-100 bg-white">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-orange-100 rounded-full">
                  <DollarSign className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">A/C Balance</p>
                  <p className="text-lg font-bold text-orange-600">₹{currentAmount?.toLocaleString('en-IN') || '0'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-full">
                  <Receipt className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">Statement Balance</p>
                  <p className="text-lg font-bold text-gray-500">₹-394,716</p>
                </div>
              </div>
            </div>
          )}
          {userRole === "cooperate" && (
            <div className="p-4 border-b border-orange-100 bg-white">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-orange-100 rounded-full">
                  <User className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">cooperate ID</p>
                  <p className="text-lg font-bold text-orange-600">{cooperateInfo?.cooperateId || "S1"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-full">
                  <User className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">Contact</p>
                  <p className="text-sm text-gray-500">{cooperateInfo?.phone || "Not provided"}</p>
                </div>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-orange-50 transition-colors duration-300"
          >
            <LogOut className="w-5 h-5 text-orange-600" />
            Log Out
          </button>
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const menuItems = [
    { name: "Flights", icon: Plane, path: "/flights" },
    { name: "Hotels", icon: Hotel, path: "/hotels" },
    { name: "Trains", icon: Train, path: "/trains" },
    { name: "Bus", icon: Bus, path: "/buses" },
    { name: "Cabs", icon: Car, path: "/cabs" },
    { name: "Visa", icon: FileText, path: "/visa" },
  ];

  useEffect(() => {
    const handleClickOutside = (event) => {
      const sidebar = document.getElementById("mobile-sidebar");
      if (sidebar && !sidebar.contains(event.target) && isSidebarOpen) {
        setIsSidebarOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isSidebarOpen]);

  useEffect(() => {
    document.body.style.overflow = isSidebarOpen ? "hidden" : "auto";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isSidebarOpen]);

  return (
    <>
      <nav
        className={`fixed top-0 z-50 bg-white text-gray-800 transition-all duration-300 w-full ${
          scrolled ? "shadow-lg py-2 rounded-full p-10 max-w-7xl mx-auto" : "py-2"
        } sticky`}
      >
        <div className="container mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center">
            <Link to="/" className="flex items-center">
              <img src={logo} alt="Urbane Travels Logo" className="h-12 w-auto" />
            </Link>
          </div>

          <div className="hidden lg:flex items-center justify-center space-x-4 flex-grow">
            {menuItems.map((item, index) => (
              <Link
                key={index}
                to={item.path}
                className="group flex flex-col items-center justify-center w-20 h-20 rounded-xl p-2 transition-all duration-300 hover:bg-orange-50"
              >
                <div className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 group-hover:bg-orange-100 transition-colors duration-300">
                  <item.icon className="w-5 h-5 text-gray-600 group-hover:text-orange-600" />
                </div>
                <span className="mt-1 text-sm font-semibold text-gray-600 group-hover:text-orange-600 transition-colors duration-300">
                  {item.name}
                </span>
              </Link>
            ))}
          </div>

          <div className="hidden lg:flex items-center">
            <AccountInfo />
          </div>

          <button
            onClick={() => setIsSidebarOpen(true)}
            className="lg:hidden flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 text-gray-600 hover:bg-orange-100 hover:text-orange-600 transition-colors duration-300"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </nav>

      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 lg:hidden transition-all duration-300"
          onClick={() => setIsSidebarOpen(false)}
        >
          <div
            id="mobile-sidebar"
            className="fixed right-0 top-0 h-full w-80 bg-white shadow-2xl p-6 transform transition-transform duration-300 ease-in-out"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-orange-100 hover:text-orange-600 transition-colors duration-300"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mt-2 mb-8">
              <div className="flex items-center">
                <img src={logo} alt="Urbane Travels Logo" className="h-12 w-auto" />
              </div>
            </div>

            <div className="mb-6">
              <AccountInfo />
            </div>

            <div className="space-y-2">
              {menuItems.map((item, index) => (
                <Link
                  key={index}
                  to={item.path}
                  className="flex items-center gap-3 p-3 rounded-xl transition-colors hover:bg-orange-50 group"
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <div className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 group-hover:bg-orange-100 transition-colors duration-300">
                    <item.icon className="w-5 h-5 text-gray-600 group-hover:text-orange-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-800 group-hover:text-orange-600">{item.name}</span>
                </Link>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-gray-200">
              <Link
                to="/customer-service"
                className="flex items-center gap-3 p-3 rounded-xl transition-colors hover:bg-orange-50"
                onClick={() => setIsSidebarOpen(false)}
              >
                <div className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 hover:bg-orange-100">
                  <User className="w-5 h-5 text-gray-600 hover:text-orange-600" />
                </div>
                <span className="text-sm font-medium text-gray-800 hover:text-orange-600">Customer Service</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}


// "use client"
// import { useState, useEffect } from "react"
// import { Link, useNavigate } from "react-router-dom";
// import { ChevronDown, Menu, X } from "lucide-react"
// import logo from '../assets/logo.png';

// // Icon Component to render different icons
// function IconComponent({ name, className }) {
//   switch (name) {
//     case "plane":
//       return (
//         <svg
//           xmlns="http://www.w3.org/2000/svg"
//           className={className}
//           viewBox="0 0 24 24"
//           fill="none"
//           stroke="currentColor"
//           strokeWidth="2"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//         >
//           <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
//         </svg>
//       )
//     case "hotel":
//       return (
//         <svg
//           xmlns="http://www.w3.org/2000/svg"
//           className={className}
//           viewBox="0 0 24 24"
//           fill="none"
//           stroke="currentColor"
//           strokeWidth="2"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//         >
//           <path d="M19 21V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v16" />
//           <path d="M2 21h20" />
//           <path d="M12 7v.01" />
//           <path d="M12 11v.01" />
//           <path d="M12 15v.01" />
//           <path d="M12 19v.01" />
//           <path d="M16 7v.01" />
//           <path d="M16 11v.01" />
//           <path d="M16 15v.01" />
//           <path d="M16 19v.01" />
//           <path d="M8 7v.01" />
//           <path d="M8 11v.01" />
//           <path d="M8 15v.01" />
//           <path d="M8 19v.01" />
//         </svg>
//       )
//     case "train":
//       return (
//         <svg
//           xmlns="http://www.w3.org/2000/svg"
//           className={className}
//           viewBox="0 0 24 24"
//           fill="none"
//           stroke="currentColor"
//           strokeWidth="2"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//         >
//           <rect x="4" y="3" width="16" height="16" rx="2" />
//           <path d="M4 11h16" />
//           <path d="M12 3v8" />
//           <path d="m8 19-2 3" />
//           <path d="m18 22-2-3" />
//           <path d="M8 15h0" />
//           <path d="M16 15h0" />
//         </svg>
//       )
//     case "bus":
//       return (
//         <svg
//           xmlns="http://www.w3.org/2000/svg"
//           className={className}
//           viewBox="0 0 24 24"
//           fill="none"
//           stroke="currentColor"
//           strokeWidth="2"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//         >
//           <path d="M8 6v6" />
//           <path d="M16 6v6" />
//           <path d="M2 12h20" />
//           <path d="M7 18h10" />
//           <path d="M18 18h1a2 2 0 0 0 2-2v-7a5 5 0 0 0-5-5H8a5 5 0 0 0-5 5v7a2 2 0 0 0 2 2h1" />
//           <circle cx="7" cy="18" r="2" />
//           <circle cx="17" cy="18" r="2" />
//         </svg>
//       )
//     case "car":
//       return (
//         <svg
//           xmlns="http://www.w3.org/2000/svg"
//           className={className}
//           viewBox="0 0 24 24"
//           fill="none"
//           stroke="currentColor"
//           strokeWidth="2"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//         >
//           <path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V16h2" />
//           <circle cx="6.5" cy="16.5" r="2.5" />
//           <circle cx="16.5" cy="16.5" r="2.5" />
//         </svg>
//       )
//     case "passport":
//       return (
//         <svg
//           xmlns="http://www.w3.org/2000/svg"
//           className={className}
//           viewBox="0 0 24 24"
//           fill="none"
//           stroke="currentColor"
//           strokeWidth="2"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//         >
//           <rect x="4" y="2" width="16" height="20" rx="2" />
//           <circle cx="12" cy="10" r="3" />
//           <path d="M8 18h8" />
//         </svg>
//       )
//     default:
//       return null
//   }
// }

// // Account Info Component
// function AccountInfo() {
//   const [isOpen, setIsOpen] = useState(false);
//   const navigate = useNavigate(); // React Router navigation

//   const handleLogout = () => {
//     localStorage.removeItem("isAuthenticated");
//     localStorage.removeItem("agentInfo"); // if you store agent details
//     navigate("/"); // redirect to login or home
//   };

//   return (
//     <div className="relative">
//       <button
//         onClick={() => setIsOpen(!isOpen)}
//         className="flex items-center gap-2 rounded-md bg-blue-50 py-2 px-4 text-sm font-medium text-blue-700 transition-all hover:bg-blue-100 focus:outline-none"
//       >
//         <div className="flex items-center gap-2">
//           <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center">
//             <span className="text-white text-xs font-bold">UT</span>
//           </div>
//           <div className="text-left">
//             <p className="text-sm font-semibold text-blue-800">HI, URBANE TRAVEL</p>
//             <p className="text-xs text-blue-600">URBANE39489169</p>
//           </div>
//         </div>
//         <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
//       </button>

//       {isOpen && (
//         <div className="absolute right-0 z-10 mt-2 w-64 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
//           <div className="p-4 border-b">
//             {/* Account Balance */}
//             <div className="flex items-center gap-3 mb-3">
//               <div className="p-2 bg-blue-50 rounded-full">
//                 {/* Balance Icon */}
//                 <svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="none">
//                   <path d="..." stroke="currentColor" />
//                 </svg>
//               </div>
//               <div>
//                 <p className="text-sm font-medium text-gray-700">A/C Balance</p>
//                 <p className="text-lg font-bold text-blue-700">₹3939</p>
//               </div>
//             </div>

//             {/* Statement Balance */}
//             <div className="flex items-center gap-3">
//               <div className="p-2 bg-blue-50 rounded-full">
//                 <svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="none">
//                   <path d="..." stroke="currentColor" />
//                 </svg>
//               </div>
//               <div>
//                 <p className="text-sm font-medium text-gray-700">Statement Balance</p>
//                 <p className="text-lg font-bold text-gray-500">₹-394716</p>
//               </div>
//             </div>
//           </div>

//           {/* ✅ Logout Link */}
//           <button
//             onClick={handleLogout}
//             className="w-full flex items-center gap-2 px-4 py-3 text-sm text-gray-700 hover:bg-blue-50"
//           >
//              <svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
//              <path
//                 d="M17 16L21 12M21 12L17 8M21 12H9M13 16V17C13 18.6569 11.6569 20 10 20H6C4.34315 20 3 18.6569 3 17V7C3 5.34315 4.34315 4 6 4H10C11.6569 4 13 5.34315 13 7V8"
//                stroke="currentColor"
//                strokeWidth="2"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//               />
//             </svg>
//             Log Out
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }

// export default function Navbar() {
//   const [isSidebarOpen, setIsSidebarOpen] = useState(false)
//   const [scrolled, setScrolled] = useState(false)

//   // Handle scroll effect for navbar
//   useEffect(() => {
//     const handleScroll = () => {
//       if (window.scrollY > 10) {
//         setScrolled(true)
//       } else {
//         setScrolled(false)
//       }
//     }

//     window.addEventListener("scroll", handleScroll)
//     return () => window.removeEventListener("scroll", handleScroll)
//   }, [])

//   const menuItems = [
//     { name: "Flights", icon: "plane", path: "/flights" },
//     { name: "Hotels", icon: "hotel", path: "/hotels" },
//     { name: "Trains", icon: "train", path: "/trains" },
//     { name: "Bus", icon: "bus", path: "/buses" },
//     { name: "Cabs", icon: "car", path: "/cabs" },
//     { name: "Visa", icon: "passport", path: "/visa" },
//   ]

//   // Close sidebar when clicking outside
//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       const sidebar = document.getElementById("mobile-sidebar")
//       if (sidebar && !sidebar.contains(event.target) && isSidebarOpen) {
//         setIsSidebarOpen(false)
//       }
//     }

//     document.addEventListener("mousedown", handleClickOutside)
//     return () => document.removeEventListener("mousedown", handleClickOutside)
//   }, [isSidebarOpen])

//   // Prevent body scroll when sidebar is open
//   useEffect(() => {
//     if (isSidebarOpen) {
//       document.body.style.overflow = "hidden"
//     } else {
//       document.body.style.overflow = "auto"
//     }
//     return () => {
//       document.body.style.overflow = "auto"
//     }
//   }, [isSidebarOpen])

//   return (
//     <>
//       {/* Navbar */}
//       <nav
//         className={`fixed w-full top-0 z-50 bg-white transition-all duration-300 ${
//           scrolled ? "shadow-lg py-2" : "py-3"
//         }`}
//       >
//         <div className="container mx-auto px-4 flex justify-between items-center">
//           {/* Company Logo */}
//           <div className="flex items-center">
//             <Link href="/" className="flex items-center">
//               {/* Replace with your actual logo */}
//               <img src={logo} alt="Urbane Travels Logo" className="h-16 w-auto" />
//             </Link>
//           </div>

//           {/* Menu Items */}        
//           <div className="hidden lg:flex items-center space-x-2">
//             {menuItems.map((item, index) => (
//               <Link
//                 key={index}
//                 to={item.path} // use "to" instead of "href" if using react-router-dom
//                 className="group flex flex-col items-center justify-center w-24 h-20 rounded-md p-2 transition-all duration-200"
//               >
//                 <div
//                   className="w-10 h-10 flex items-center justify-center rounded-full 
//                   group-hover:bg-blue-100 bg-blue-800 transition-colors duration-200"
//                 >
//                 <IconComponent
//                     name={item.icon}
//                     className="w-5 h-5 group-hover:text-blue-600 text-white transition-colors duration-200"
//                   />

//                 </div>
//                 <span
//                   className="mt-1 text-sm font-bold group-hover:text-gray-800 text-blue-700 transition-colors duration-200"
//                 >
//                   {item.name}
//                 </span>
//               </Link>
//             ))}
//           </div>


//           {/* Account Info */}
//           <div className="hidden lg:flex items-center">
//             <AccountInfo />
//           </div>

//           {/* Mobile Menu Button */}
//           <button
//             onClick={() => setIsSidebarOpen(true)}
//             className="lg:hidden flex items-center justify-center w-10 h-10 rounded-full bg-blue-50 text-blue-600 
//             focus:outline-none hover:bg-blue-100 transition-colors"
//             aria-label="Open menu"
//           >
//             <Menu className="w-5 h-5" />
//           </button>
//         </div>
//       </nav>

//       {/* Mobile Sidebar Overlay */}
//       {isSidebarOpen && (
//         <div
//           className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 lg:hidden transition-all"
//           onClick={() => setIsSidebarOpen(false)}
//         >
//           {/* Sidebar Content - Prevent click propagation */}
//           <div
//             id="mobile-sidebar"
//             className="fixed right-0 top-0 h-full w-72 bg-white shadow-xl p-5 transform transition-transform 
//             duration-300 ease-in-out"
//             onClick={(e) => e.stopPropagation()}
//           >
//             {/* Close Button */}
//             <button
//               onClick={() => setIsSidebarOpen(false)}
//               className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-blue-50 
//               text-blue-600 hover:bg-blue-100 transition-colors"
//               aria-label="Close menu"
//             >
//               <X className="w-4 h-4" />
//             </button>

//             <div className="mt-2 mb-8">
//               <div className="flex items-center">
//                 <img
//                   src="/placeholder.svg?height=80&width=160"
//                   alt="Urbane Travels Logo"
//                   className="h-16 w-auto mr-2"
//                 />
//               </div>
//             </div>

//             {/* Account Info in Mobile */}
//             <div className="mb-6">
//               <AccountInfo />
//             </div>

//             {/* Sidebar Menu */}
//             <div className="space-y-1">
//               {menuItems.map((item, index) => (
//                 <Link
//                   key={index}
//                   href={item.path}
//                   className="flex items-center gap-3 p-3 rounded-lg transition-colors hover:bg-blue-50 group"
//                   onClick={() => setIsSidebarOpen(false)}
//                 >
//                   <div
//                     className="w-9 h-9 flex items-center justify-center rounded-full bg-blue-100 
//                   group-hover:bg-blue-200 transition-colors"
//                   >
//                     <IconComponent name={item.icon} className="w-4 h-4 text-blue-600" />
//                   </div>
//                   <span className="text-sm font-medium text-gray-800">{item.name}</span>
//                 </Link>
//               ))}
//             </div>

//             {/* Customer Service */}
//             <div className="mt-8 pt-6 border-t border-gray-100">
//               <Link
//                 href="/customer-service"
//                 className="flex items-center gap-3 p-3 rounded-lg transition-colors hover:bg-blue-50"
//                 onClick={() => setIsSidebarOpen(false)}
//               >
//                 <div className="w-9 h-9 flex items-center justify-center rounded-full bg-orange-100">
//                   <svg
//                     className="w-4 h-4 text-orange-600"
//                     viewBox="0 0 24 24"
//                     fill="none"
//                     xmlns="http://www.w3.org/2000/svg"
//                   >
//                     <path
//                       d="M18 18.7023C18 15.6706 14.5 15 12 15C9.5 15 6 15.6706 6 18.7023M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
//                       stroke="currentColor"
//                       strokeWidth="2"
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                     />
//                     <path
//                       d="M15 9C15 10.6569 13.6569 12 12 12C10.3431 12 9 10.6569 9 9C9 7.34315 10.3431 6 12 6C13.6569 6 15 7.34315 15 9Z"
//                       stroke="currentColor"
//                       strokeWidth="2"
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                     />
//                   </svg>
//                 </div>
//                 <span className="text-sm font-medium text-gray-800">Customer Service</span>
//               </Link>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   )
// }