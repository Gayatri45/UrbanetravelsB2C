"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import { toast } from "react-hot-toast"
import { Film, Users, Mail, Phone, Building, Eye, Sparkles } from "lucide-react"
import { API_URL } from "../api/api"

// Configure axios to send cookies
axios.defaults.withCredentials = true

function CooperateProductions() {
  const navigate = useNavigate()
  const [productions, setProductions] = useState([])
  const [cooperateUniqueKey, setCooperateUniqueKey] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    const cooperate = JSON.parse(localStorage.getItem("cooperateInfo") || "{}")
    console.log("Cooperate from localStorage:", cooperate)
    const fetchedCooperateUniqueKey = cooperate.cooperateUniqueKey
    if (!fetchedCooperateUniqueKey) {
      setError("Please log in as a cooperate user to view productions")
      toast.error("Please log in as a cooperate user to view productions")
      navigate("/cooperate")
      return
    }
    setCooperateUniqueKey(fetchedCooperateUniqueKey)
  }, [navigate])

  useEffect(() => {
    if (!cooperateUniqueKey) return

    const fetchProductions = async () => {
      try {
        const url = `${API_URL}/cooperate/productions?cooperateUniqueKey=${cooperateUniqueKey}`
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
          localStorage.removeItem("cooperateInfo")
          localStorage.removeItem("userRole")
          navigate("/agents/cooperate")
        }
      }
    }
    fetchProductions()
  }, [cooperateUniqueKey, navigate])

  const handleViewProjects = (production) => {
    // const production = JSON.parse(localStorage.setItem("productionInfo") || "{}")
    console.log(production)
    sessionStorage.setItem("productionInfo", JSON.stringify(production))
    navigate(`/cooperate/projects/${production.id}`)
  }

  return (
    <div className="min-h-screen">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-6 mb-8 p-6 bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl border border-indigo-100">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">
            Productions Portfolio
          </h1>
          <p className="text-slate-600 flex items-center gap-2">
            <Building className="w-4 h-4 text-indigo-500" />
            Corporate ID: {cooperateUniqueKey}
          </p>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl shadow-md">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            {error}
          </div>
        </div>
      )}

      {/* Productions Grid */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-lg flex items-center justify-center">
            <Film className="w-4 h-4 text-white" />
          </div>
          Your Productions
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {productions.length === 0 ? (
            <div className="col-span-full text-center py-16">
              <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Film className="w-12 h-12 text-indigo-400" />
              </div>
              <p className="text-slate-500 text-lg">No productions assigned</p>
              <p className="text-slate-400 text-sm mt-2">Contact your administrator to get access</p>
            </div>
          ) : (
            productions.map((production) => (
              <div
                key={production.id}
                className="group bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-indigo-100 hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-500 overflow-hidden"
              >
                {/* Production Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 p-6 text-white">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                      <Film className="w-5 h-5" />
                    </div>
                    <h3 className="text-xl font-bold truncate">{production.productionName}</h3>
                  </div>
                  <p className="text-indigo-100 text-sm">Production #{production.id}</p>
                </div>

                {/* Production Details */}
                <div className="p-6 space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-slate-600">
                      <Building className="w-4 h-4 text-indigo-500" />
                      <span className="text-sm font-medium">GST: {production.gstNo}</span>
                    </div>

                    <div className="flex items-center gap-3 text-slate-600">
                      <Users className="w-4 h-4 text-indigo-500" />
                      <span className="text-sm font-medium">Owner: {production.ownerName}</span>
                    </div>

                    <div className="flex items-center gap-3 text-slate-600">
                      <Mail className="w-4 h-4 text-indigo-500" />
                      <span className="text-sm font-medium truncate">{production.email}</span>
                    </div>

                    <div className="flex items-center gap-3 text-slate-600">
                      <Phone className="w-4 h-4 text-indigo-500" />
                      <span className="text-sm font-medium">{production.phone}</span>
                    </div>
                  </div>

                  {/* Members */}
                  <div className="pt-4 border-t border-indigo-100">
                    <p className="text-xs font-semibold text-slate-500 mb-2">TEAM MEMBERS</p>
                    <div className="flex flex-wrap gap-2">
                      {production.cooperateMembers.map((member, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-medium"
                        >
                          {member}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="pt-4">
                    <button
                      onClick={() => handleViewProjects(production)}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-2xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold"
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
