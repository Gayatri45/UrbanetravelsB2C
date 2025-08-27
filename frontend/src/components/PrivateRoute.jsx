// import { Navigate } from "react-router-dom";
// import { useState, useEffect } from "react";
// import Loader from "../common/Loader";

// const PrivateRoute = ({ children }) => {

//   const [isAuthenticated, setIsAuthenticated] = useState(null); // null = loading, true = authenticated, false = not authenticated

//   useEffect(() => {
//     const verifyToken = async () => {
//       const token = localStorage.getItem("authToken");
//       const agentUniqueKey = localStorage.getItem("agentUniqueKey"); // Optional: for additional verification

//       if (!token) {
//         setIsAuthenticated(false);
//         return;
//       }
//       try {
//         const response = await fetch("http://192.168.1.55:3000/api/agents/verify", {
//           method: "GET",
//           headers: {
//             "Authorization": `Bearer ${token}`,
//             // Optional: Include agentUniqueKey in headers if backend expects it
//             "X-Agent-Unique-Key": agentUniqueKey || "",
//           },
//         });

//         if (response.ok) {
//           const result = await response.json();
//           if (result.message === "Authenticated") {
//             setIsAuthenticated(true);
//           } else {
//             setIsAuthenticated(false);
//             localStorage.removeItem("authToken");
//             localStorage.removeItem("agentUniqueKey");
//             localStorage.removeItem("isAuthenticated");
//             localStorage.removeItem("agentInfo");
//           }
//         } else {
//           setIsAuthenticated(false);
//           localStorage.removeItem("authToken");
//           localStorage.removeItem("agentUniqueKey");
//           localStorage.removeItem("isAuthenticated");
//           localStorage.removeItem("agentInfo");
//         }
//       } catch (error) {
//         console.error("Token verification error:", error);
//         setIsAuthenticated(false);
//         localStorage.removeItem("authToken");
//         localStorage.removeItem("agentUniqueKey");
//         localStorage.removeItem("isAuthenticated");
//         localStorage.removeItem("agentInfo");
//       }
//     };

//     verifyToken();
//   }, []);

//   if (isAuthenticated === null) {
//     return <Loader />;
//   }
//   return isAuthenticated ? children : <Navigate to="/" replace />;
// };

// export default PrivateRoute;

// import { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import Loader from "../common/Loader";

// const PrivateRoute = ({ children }) => {
//   const [isAuthenticated, setIsAuthenticated] = useState(null); // null = loading, true = authenticated, false = not authenticated
//   const navigate = useNavigate();

//   useEffect(() => {
//     const checkAuth = async () => {
//       const role = localStorage.getItem("userRole");

//       if (!role) {
//         setIsAuthenticated(false);
//         localStorage.removeItem("userRole");
//         localStorage.removeItem("agentInfo");
//         navigate("/login");
//         return;
//       }

//       if (role === "agent" || role === "staff") {
//         // For both agent and staff, rely on userRole in localStorage
//         setIsAuthenticated(true);
//       } else {
//         setIsAuthenticated(false);
//         localStorage.removeItem("userRole");
//         localStorage.removeItem("agentInfo");
//         navigate("/login");
//       }
//     };

//     checkAuth();
//   }, [navigate]);

//   if (isAuthenticated === null) {
//     return <Loader />;
//   }

//   return isAuthenticated ? children : null;
// };

// export default PrivateRoute;

'use client'

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Loader from "../common/Loader/index";

const PrivateRoute = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(null); // null = loading, true = authenticated, false = not authenticated
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      const role = localStorage.getItem("userRole");

      if (!role) {
        setIsAuthenticated(false);
        localStorage.removeItem("userRole");
        localStorage.removeItem("agentInfo");
        localStorage.removeItem("cooperateInfo");
        navigate("/"); // Default to agent login as fallback
        return;
      }

      if (role === "agent" || role === "cooperate") {
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
        localStorage.removeItem("userRole");
        localStorage.removeItem("agentInfo");
        localStorage.removeItem("cooperateInfo");
        // Redirect based on role (or default to agent login if role is invalid)
        navigate(role === "cooperate" ? "/cooperate" : "/agents");
      }
    };

    checkAuth();
  }, [navigate]);

  if (isAuthenticated === null) {
    return <Loader />;
  }

  return isAuthenticated ? children : null;
};

export default PrivateRoute;