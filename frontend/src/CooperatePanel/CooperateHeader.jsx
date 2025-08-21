"use client"
import { LogOut, Menu, X, Bell, User } from "lucide-react"

const CooperateHeader = ({ sidebarOpen, setSidebarOpen }) => {
  const cooperate = JSON.parse(localStorage.getItem("cooperateInfo") || "{}")
  const cooperateName = cooperate.name || "Corporate User"

  return (
    <header className="bg-white/80 backdrop-blur-xl shadow-lg border-b border-indigo-100 p-6 flex justify-between items-center">
      <div className="flex items-center gap-6">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-controls="sidebar"
          aria-expanded={sidebarOpen}
          className="block lg:hidden p-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 transition-all duration-200 shadow-md hover:shadow-lg"
        >
          {sidebarOpen ? <X className="w-5 h-5 text-indigo-700" /> : <Menu className="w-5 h-5 text-indigo-700" />}
        </button>
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">
            Corporate Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-1">Welcome back, {cooperateName}</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="p-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 transition-all duration-200 shadow-md hover:shadow-lg relative">
          <Bell className="w-5 h-5 text-indigo-700" />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
        </button>

        <div className="flex items-center gap-3 px-4 py-2 bg-indigo-50 rounded-xl">
          <div className="w-8 h-8 bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-lg flex items-center justify-center">
            <User className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-medium text-slate-700">{cooperateName}</span>
        </div>

        <button
          onClick={() => {
            localStorage.removeItem("cooperateInfo")
            localStorage.removeItem("userRole")
            window.location.href = "/agents/cooperate"
          }}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </header>
  )
}

export default CooperateHeader
