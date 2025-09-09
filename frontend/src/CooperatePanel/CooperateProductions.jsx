// "use client"

// import { useState, useEffect } from "react"
// import { useNavigate } from "react-router-dom"
// import axios from "axios"
// import { toast } from "react-hot-toast"
// import { Film, Users, Mail, Phone, Building, Eye, Sparkles } from "lucide-react"
// import { API_URL } from "../api/api"

// // Configure axios to send cookies
// axios.defaults.withCredentials = true

// function CooperateProductions() {
//   const navigate = useNavigate()
//   const [productions, setProductions] = useState([])
//   const [staffUniqueKey, setCooperateUniqueKey] = useState("")
//   const [error, setError] = useState("")

//   useEffect(() => {
//     const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}")
//     console.log("Cooperate from localStorage:", staff)
//     const staffUniqueKey = staff.staffUniqueKey
//     if (!staffUniqueKey) {
//       setError("Please log in as a cooperate user to view productions")
//       toast.error("Please log in as a cooperate user to view productions")
//       navigate("/cooperate/login")
//       return
//     }
//     setCooperateUniqueKey(staffUniqueKey)
//   }, [navigate])

//   useEffect(() => {
//     if (!staffUniqueKey) return

//     const fetchProductions = async () => {
//       try {
//         const url = `${API_URL}/cooperate/productions?staffUniqueKey=${staffUniqueKey}`
//         console.log(`Sending request to: ${url}`)
//         const config = {
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}`,
//           },
//         }
//         console.log("Axios request config:", config)
//         const response = await axios.get(url, config)
//         console.log("Productions response:", response.data)
//         setProductions(response.data || [])
//         if (response.data.length === 0) {
//           setError("No productions found for this cooperate user")
//         }
//       } catch (err) {
//         console.error("Error fetching productions:", err.message, err.response?.data)
//         const errorMsg = err.response?.data?.error || "Failed to load productions"
//         setError(errorMsg)
//         toast.error(errorMsg)
//         if (err.response?.status === 404 || err.response?.data?.redirect) {
//           localStorage.removeItem("staffInfo")
//           localStorage.removeItem("userRole")
//           navigate("/agents/cooperate")
//         }
//       }
//     }
//     fetchProductions()
//   }, [staffUniqueKey, navigate])

//   const handleViewProjects = (production) => {
//     // const production = JSON.parse(localStorage.setItem("productionInfo") || "{}")
//     console.log(production)
//     sessionStorage.setItem("productionInfo", JSON.stringify(production))
//     navigate(`/cooperate/projects/${production.productionId}`)
//   }

//   return (
//     <div className="min-h-screen">
//       {/* Header Section */}
//       <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-6 mb-8 p-6 bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl border border-indigo-100">
//         <div className="space-y-2">
//           <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">
//             Productions Portfolio
//           </h1>
//           <p className="text-slate-600 flex items-center gap-2">
//             <Building className="w-4 h-4 text-indigo-500" />
//             Corporate ID: {staffUniqueKey}
//           </p>
//         </div>
//       </div>

//       {/* Error Message */}
//       {error && (
//         <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl shadow-md">
//           <div className="flex items-center gap-2">
//             <Sparkles className="w-5 h-5" />
//             {error}
//           </div>
//         </div>
//       )}

//       {/* Productions Grid */}
//       <div className="space-y-6">
//         <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
//           <div className="w-8 h-8 bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-lg flex items-center justify-center">
//             <Film className="w-4 h-4 text-white" />
//           </div>
//           Your Productions
//         </h2>
  
//         <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
//           {productions.length === 0 ? (
//             <div className="col-span-full text-center py-16">
//               <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
//                 <Film className="w-12 h-12 text-indigo-400" />
//               </div>
//               <p className="text-slate-500 text-lg">No productions assigned</p>
//               <p className="text-slate-400 text-sm mt-2">Contact your administrator to get access</p>
//             </div>
//           ) : (
//             productions.map((production) => (
//               <div
//                 key={production.id}
//                 className="group bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-indigo-100 hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-500 overflow-hidden"
//               >
//                 {/* Production Header */}
//                 <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 p-6 text-white">
//                   <div className="flex items-center gap-3 mb-2">
//                     <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
//                       <Film className="w-5 h-5" />
//                     </div>
//                     <h3 className="text-xl font-bold truncate">{production.productionName}</h3>
//                   </div>
//                   <p className="text-indigo-100 text-sm">Production #{production.productionId}</p>
//                 </div>

//                 {/* Production Details */}
//                 <div className="p-6 space-y-4">
//                   <div className="space-y-3">
//                     <div className="flex items-center gap-3 text-slate-600">
//                       <Users className="w-4 h-4 text-indigo-500" />
//                       <span className="text-sm font-medium">Owner: {production.ownerName}</span>
//                     </div>
//                   </div>

//                   {/* Members */}
//                   <div className="pt-4 border-t border-indigo-100">
//                     <p className="text-xs font-semibold text-slate-500 mb-2">TEAM MEMBERS</p>
//                     <div className="flex flex-wrap gap-2">
//                       {production.StaffMembers?.length > 0 ? (
//                         production.StaffMembers.map((member) => (
//                           <div
//                             key={member.staffId}
//                             className="px-3 py-2 bg-indigo-50 text-indigo-700 rounded-xl text-xs font-medium shadow-sm flex flex-col"
//                           >
//                             <span className="font-semibold">{member.name}</span>
//                             <span className="text-slate-500">{member.email}</span>
//                             <span className="text-slate-500">{member.phone}</span>
//                           </div>
//                         ))
//                       ) : (
//                         <span className="text-slate-400 text-xs">No staff assigned</span>
//                       )}
//                     </div>
//                   </div>

//                   {/* Action Button */}
//                   <div className="pt-4">
//                     <button
//                       onClick={() => handleViewProjects(production)}
//                       className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-2xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold"
//                     >
//                       <Eye className="w-4 h-4" />
//                       View Projects
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             ))
//           )}
//         </div>

//       </div>
//     </div>
//   )
// }

// export default CooperateProductions

"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import { toast } from "react-hot-toast"
import { Film, Users, Mail, Phone, Building, Eye, Sparkles, FileText } from "lucide-react"
import { API_URL } from "../api/api"

// Configure axios to send cookies
axios.defaults.withCredentials = true

function CooperateProductions() {
  const navigate = useNavigate()
  const [productions, setProductions] = useState([])
  const [staffUniqueKey, setCooperateUniqueKey] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}")
    console.log("Cooperate from localStorage:", staff)
    const staffUniqueKey = staff.staffUniqueKey
    if (!staffUniqueKey) {
      setError("Please log in as a cooperate user to view productions")
      toast.error("Please log in as a cooperate user to view productions")
      navigate("/corporate/login")
      return
    }
    setCooperateUniqueKey(staffUniqueKey)
  }, [navigate])

  useEffect(() => {
    if (!staffUniqueKey) return

    const fetchProductions = async () => {
      try {
        const url = `${API_URL}/corporate/productions?staffUniqueKey=${staffUniqueKey}`
        console.log(`Sending request to: ${url}`)
        const config = {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}`,
          },
        }
        console.log("Axios request config:", config)
        const response = await axios.get(url, config)
        console.log("Productions response:", response.data)
        setProductions(response.data || [])
        if (response.data.length === 0) {
          setError("No productions found for this cooperate user")
        }
      } catch (err) {
        console.error("Error fetching productions:", err.message, err.response?.data)
        const errorMsg = err.response?.data?.error || "Failed to load productions"
        setError(errorMsg)
        toast.error(errorMsg)
        if (err.response?.status === 404 || err.response?.data?.redirect) {
          localStorage.removeItem("staffInfo")
          localStorage.removeItem("userRole")
          navigate("/corporate/login")
        }
      }
    }
    fetchProductions()
  }, [staffUniqueKey, navigate])

  const handleViewProjects = (production) => {
    console.log(production)
    sessionStorage.setItem("productionInfo", JSON.stringify(production))
    navigate(`/corporate/projects/${production.productionId}`)
  }

  return (
    <div className="min-h-screen p-4 md:p-6 bg-gray-50">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4 mb-10 p-6 bg-white rounded-3xl shadow-lg border border-indigo-100">
        <div className="space-y-3">
          <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">
            Productions Portfolio
          </h1>
          <p className="text-slate-600 flex items-center gap-2 text-sm font-medium">
            <Building className="w-5 h-5 text-indigo-500" />
            Corporate ID: {staffUniqueKey}
          </p>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-8 p-5 bg-red-50 border border-red-200 text-red-700 rounded-2xl shadow-md">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5" />
            <span className="font-medium">{error}</span>
          </div>
        </div>
      )}

      {/* Productions Grid */}
      <div className="space-y-8 p-3">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-lg flex items-center justify-center">
            <Film className="w-4 h-4 text-white" />
          </div>
          Your Productions
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {productions.length === 0 ? (
            <div className="col-span-full text-center py-20 bg-white rounded-3xl shadow-md border border-indigo-100">
              <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Film className="w-12 h-12 text-indigo-400" />
              </div>
              <p className="text-slate-600 text-lg font-medium">No productions assigned</p>
              <p className="text-slate-400 text-sm mt-2">Contact your administrator to get access</p>
            </div>
          ) : (
            productions.map((production) => (
              <div
                key={production.productionId}
                className="group bg-white rounded-3xl shadow-lg border border-indigo-100 hover:shadow-xl transition-all duration-300 overflow-hidden"
              >
                {/* Production Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 p-6 text-white">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                      <Film className="w-5 h-5" />
                    </div>
                    <h3 className="text-xl font-bold truncate">{production.productionName}</h3>
                  </div>
                  <p className="text-indigo-100 text-sm">Production #{production.productionId}</p>
                </div>

                {/* Production Details */}
                <div className="p-6 space-y-5">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-slate-600">
                      <Users className="w-4 h-4 text-indigo-500" />
                      <span className="text-sm font-medium">Owner: {production.ownerName}</span>
                    </div>
                  </div>

                  {/* GST Details */}
                  {production.GST && (
                    <div className="pt-4 border-t border-indigo-100">
                      <p className="text-xs font-semibold text-slate-500 mb-2 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-indigo-500" />
                        GST Details
                      </p>
                      <div className="space-y-2 text-sm text-slate-600">
                        <p><span className="font-medium">GST Number:</span> {production.GST.gstNumber}</p>
                        <p><span className="font-medium">Company:</span> {production.GST.gstCompanyName}</p>
                        <p><span className="font-medium">Address:</span> {production.GST.gstAddress}, {production.GST.gstArea}, {production.GST.gstCity}, {production.GST.gstPostalCode}</p>
                        <p className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-indigo-500" />
                          {production.GST.gstEmail}
                        </p>
                        <p className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-indigo-500" />
                          {production.GST.gstPhoneNumber}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Members */}
                  <div className="pt-4 border-t border-indigo-100">
                    <p className="text-xs font-semibold text-slate-500 mb-2">TEAM MEMBERS</p>
                    <div className="flex flex-wrap gap-2">
                      {production.StaffMembers?.length > 0 ? (
                        production.StaffMembers.map((member) => (
                          <div
                            key={member.staffId}
                            className="px-3 py-2 bg-indigo-50 text-indigo-700 rounded-xl text-xs font-medium shadow-sm flex flex-col"
                          >
                            <span className="font-semibold">{member.name}</span>
                            <span className="text-slate-500">{member.email}</span>
                            <span className="text-slate-500">{member.phone}</span>
                          </div>
                        ))
                      ) : (
                        <span className="text-slate-400 text-xs">No staff assigned</span>
                      )}
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="pt-4">
                    <button
                      onClick={() => handleViewProjects(production)}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105 font-semibold"
                    >
                      <Eye className="w-4 h-4" />
                      View Projects
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default CooperateProductions

  // <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
  //         {productions.length === 0 ? (
  //           <div className="col-span-full text-center py-16">
  //             <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
  //               <Film className="w-12 h-12 text-indigo-400" />
  //             </div>
  //             <p className="text-slate-500 text-lg">No productions assigned</p>
  //             <p className="text-slate-400 text-sm mt-2">Contact your administrator to get access</p>
  //           </div>
  //         ) : (
  //           productions.map((production) => (
  //             <div
  //               key={production.id}
  //               className="group bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-indigo-100 hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-500 overflow-hidden"
  //             >
  //               {/* Production Header */}
  //               <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 p-6 text-white">
  //                 <div className="flex items-center gap-3 mb-2">
  //                   <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
  //                     <Film className="w-5 h-5" />
  //                   </div>
  //                   <h3 className="text-xl font-bold truncate">{production.productionName}</h3>
  //                 </div>
  //                 <p className="text-indigo-100 text-sm">Production #{production.id}</p>
  //               </div>

  //               {/* Production Details */}
  //               <div className="p-6 space-y-4">
  //                 <div className="space-y-3">
  //                   <div className="flex items-center gap-3 text-slate-600">
  //                     <Building className="w-4 h-4 text-indigo-500" />
  //                     <span className="text-sm font-medium">GST: {production.gstNo}</span>
  //                   </div>

  //                   <div className="flex items-center gap-3 text-slate-600">
  //                     <Users className="w-4 h-4 text-indigo-500" />
  //                     <span className="text-sm font-medium">Owner: {production.ownerName}</span>
  //                   </div>

  //                   <div className="flex items-center gap-3 text-slate-600">
  //                     <Mail className="w-4 h-4 text-indigo-500" />
  //                     <span className="text-sm font-medium truncate">{production.email}</span>
  //                   </div>

  //                   <div className="flex items-center gap-3 text-slate-600">
  //                     <Phone className="w-4 h-4 text-indigo-500" />
  //                     <span className="text-sm font-medium">{production.phone}</span>
  //                   </div>
  //                 </div>

  //                 {/* Members */}
  //                 <div className="pt-4 border-t border-indigo-100">
  //                   <p className="text-xs font-semibold text-slate-500 mb-2">TEAM MEMBERS</p>
  //                   <div className="flex flex-wrap gap-2">
  //                     {production.StaffMembers.map((member, index) => (
  //                       <span
  //                         key={index}
  //                         className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-medium"
  //                       >
  //                         {member}
  //                       </span>
  //                     ))}
  //                   </div>
  //                 </div>

  //                 {/* Action Button */}
  //                 <div className="pt-4">
  //                   <button
  //                     onClick={() => handleViewProjects(production)}
  //                     className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-2xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold"
  //                   >
  //                     <Eye className="w-4 h-4" />
  //                     View Projects
  //                   </button>
  //                 </div>
  //               </div>
  //             </div>
  //           ))
  //         )}
  //       </div>