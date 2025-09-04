

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import { toast } from "react-hot-toast"
import { Lock, User, Building, Sparkles } from "lucide-react"
import { API_URL } from "../api/api"

const CooperateLogin = () => {
  const [username, setUsername] = useState("Urbane-GAYATRI KUMARI-269")
  const [password, setPassword] = useState("12345")
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}")
    console.log("Cooperate from localStorage:", staff)
    const staffUniqueKey = staff.staffUniqueKey
    if (staffUniqueKey) {
      navigate("/cooperate/productions")
      return
    }
  }, [navigate])

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await axios.post(
        `${API_URL}/cooperate/login`,
        {
          username,
          password,
        },
        { withCredentials: true },
      )

      console.log(response)

      // Store cooperate data for UI purposes (including cooperateUniqueKey)
      localStorage.setItem(
        "staffInfo",
        JSON.stringify({
          staffId: response.data.Staff.staffId,
          staffUniqueKey: response.data.Staff.staffUniqueKey,
          name: response.data.Staff.name,
          email: response.data.Staff.email,
        }),
      )
      // localStorage.setItem("accessToken", response.data.Staff.accessToken);
      localStorage.setItem("userRole", "staff")

      toast.success("Login successful!")
      navigate("/cooperate/productions")
    } catch (error) {
      const errorMessage = error.response?.data?.error || "Login failed"
      toast.error(errorMessage)
      if (error.response?.data?.redirect) {
        navigate(error.response.data.redirect.replace("/", ""))
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-indigo-100 p-4">
      <div className="bg-white/80 backdrop-blur-xl p-10 rounded-3xl shadow-2xl w-full max-w-md border border-indigo-100">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Building className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">
            Corporate Portal
          </h2>
          <p className="text-slate-600 mt-2 flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            Welcome to Urbane Travels
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-3">Username</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-indigo-500" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-12 pr-4 py-4 border border-indigo-200 rounded-2xl focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 transition-all duration-300 bg-white/80 text-slate-800 shadow-md outline-none"
                placeholder="Enter username (e.g., Urbane-Manoj-2@#)"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-3">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-indigo-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-4 py-4 border border-indigo-200 rounded-2xl focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 transition-all duration-300 bg-white/80 text-slate-800 shadow-md outline-none"
                placeholder="Enter password"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 px-6 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-2xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold ${
              loading ? "opacity-50 cursor-not-allowed transform-none" : ""
            }`}
          >
            {loading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Signing In...
              </div>
            ) : (
              "Sign In to Portal"
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-xs text-slate-500">Secure corporate access portal</p>
        </div>
      </div>
    </div>
  )
}

export default CooperateLogin
