'use client'

import { useEffect, useState } from "react"
import { NavLink } from "react-router-dom"
import {
  TrendingUp,
  Users,
  Calendar,
  DollarSign,
  Plane,
  Hotel,
  Phone,
  CreditCard,
  BarChart3,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react"

const ECommerce = () => {
  const [agent, setAgent] = useState(null)

  useEffect(() => {
    try {
      const storedAgent = localStorage.getItem("agentInfo")
      if (storedAgent) {
        setAgent(JSON.parse(storedAgent))
      }
    } catch (err) {
      console.error("Error parsing agentInfo from localStorage:", err)
    }
  }, [])

  const statsCards = [
    {
      title: "Total Bookings",
      value: "1,234",
      change: "+12%",
      changeType: "positive",
      icon: Calendar,
      bgColor: "bg-gray-200",
    },
    {
      title: "Revenue",
      value: "₹2,45,678",
      change: "+8%",
      changeType: "positive",
      icon: DollarSign,
      bgColor: "bg-gray-200",
    },
    {
      title: "Active Customers",
      value: "856",
      change: "+15%",
      changeType: "positive",
      icon: Users,
      bgColor: "bg-gray-200",
    },
    {
      title: "Conversion Rate",
      value: "68%",
      change: "-2%",
      changeType: "negative",
      icon: TrendingUp,
      bgColor: "bg-gray-200",
    },
  ]

  const recentBookings = [
    {
      id: "#FL001",
      type: "Flight",
      customer: "John Doe",
      amount: "₹15,450",
      status: "Confirmed",
      date: "2025-01-05",
      icon: Plane,
    },
    {
      id: "#HT002",
      type: "Hotel",
      customer: "Jane Smith",
      amount: "₹8,900",
      status: "Pending",
      date: "2025-01-04",
      icon: Hotel,
    },
    {
      id: "#FL003",
      type: "Flight",
      customer: "Mike Johnson",
      amount: "₹22,100",
      status: "Confirmed",
      date: "2025-01-03",
      icon: Plane,
    },
  ]

  return (
    <div className="min-h-screen bg-white p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-1 tracking-tight">
          Welcome back, {agent?.contactPersonName || "Agent"}! 👋
        </h1>
        <p className="text-gray-600 text-sm">Here's what's happening with your business today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {statsCards.map((stat, index) => (
          <div
            key={index}
            className="bg-gray-100 rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300"
          >
            <div className={`${stat.bgColor} p-3 flex items-center justify-between`}>
              <stat.icon className="h-6 w-6 text-orange-400" />
              <div
                className={`flex items-center text-xs font-medium ${
                  stat.changeType === "positive" ? "text-green-500" : "text-red-500"
                }`}
              >
                {stat.changeType === "positive" ? (
                  <ArrowUpRight className="h-4 w-4 mr-1" />
                ) : (
                  <ArrowDownRight className="h-4 w-4 mr-1" />
                )}
                {stat.change}
              </div>
            </div>
            <div className="p-3">
              <h3 className="text-xl font-bold text-gray-800 mb-1">{stat.value}</h3>
              <p className="text-gray-600 text-xs">{stat.title}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="bg-gray-100 rounded-lg shadow-md border border-gray-200 overflow-hidden">
            <div className="bg-gray-200 p-4">
              <h2 className="text-base font-semibold text-gray-800 mb-1">Agent Information</h2>
              <p className="text-gray-600 text-xs">Your account details</p>
            </div>
            <div className="p-4">
              {agent ? (
                <div className="space-y-3">
                  <div className="flex items-center p-2 bg-white rounded-lg">
                    <div className="w-8 h-8 bg-orange-300 rounded-lg flex items-center justify-center mr-3">
                      <Users className="h-4 w-4 text-gray-800" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">Organization</p>
                      <p className="font-semibold text-gray-800 text-sm">{agent.orgName}</p>
                    </div>
                  </div>
                  <div className="flex items-center p-2 bg-white rounded-lg">
                    <div className="w-8 h-8 bg-orange-300 rounded-lg flex items-center justify-center mr-3">
                      <Users className="h-4 w-4 text-gray-800" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">Contact Person</p>
                      <p className="font-semibold text-gray-800 text-sm">{agent.contactPersonName}</p>
                    </div>
                  </div>
                  <div className="flex items-center p-2 bg-white rounded-lg">
                    <div className="w-8 h-8 bg-orange-300 rounded-lg flex items-center justify-center mr-3">
                      <CreditCard className="h-4 w-4 text-gray-800" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">Agent ID</p>
                      <p className="font-semibold text-gray-800 text-sm">{agent.id}</p>
                    </div>
                  </div>
                  <div className="flex items-center p-2 bg-white rounded-lg">
                    <div className="w-8 h-8 bg-orange-300 rounded-lg flex items-center justify-center mr-3">
                      <Activity className="h-4 w-4 text-gray-800" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">Unique Key</p>
                      <p className="font-semibold text-gray-800 text-xs">{agent.agentUniqueKey}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Users className="h-6 w-6 text-red-500" />
                  </div>
                  <p className="text-red-500 font-medium text-sm">No agent information available</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-gray-100 rounded-lg shadow-md border border-gray-200 overflow-hidden">
            <div className="bg-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-gray-800 mb-1">Recent Bookings</h2>
                  <p className="text-gray-600 text-xs">Latest transactions and bookings</p>
                </div>
                <BarChart3 className="h-6 w-6 text-orange-400" />
              </div>
            </div>
            <div className="p-4">
              <div className="space-y-3">
                {recentBookings.map((booking, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-white rounded-lg hover:bg-gray-50 transition-all duration-200"
                  >
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mr-3">
                        <booking.icon className="h-5 w-5 text-orange-400" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800 text-sm">
                          {booking.id} - {booking.type}
                        </p>
                        <p className="text-xs text-gray-600">
                          {booking.customer} • {booking.date}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-800 text-sm">{booking.amount}</p>
                      <span
                        className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                          booking.status === "Confirmed"
                            ? "bg-green-50 text-green-600"
                            : "bg-yellow-50 text-yellow-600"
                        }`}
                      >
                        {booking.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-gray-100 rounded-lg shadow-md border border-gray-200 overflow-hidden">
            <div className="bg-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-gray-800 mb-1">Quick Actions</h2>
                  <p className="text-gray-600 text-xs">Fast access to common tasks</p>
                </div>
                <Activity className="h-6 w-6 text-orange-400" />
              </div>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <NavLink
                  to="/services/flights"
                  target="_blank"
                  className="flex items-center p-3 bg-white rounded-lg hover:bg-gray-50 transition-all duration-200 group"
                >
                  <div className="w-10 h-10 bg-orange-300 rounded-lg flex items-center justify-center mr-3 group-hover:scale-105 transition-transform">
                    <Plane className="h-5 w-5 text-gray-800" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">Book Flight</p>
                    <p className="text-xs text-gray-600">Search and book flights</p>
                  </div>
                </NavLink>

                <NavLink
                  to="/agents/hotels/home"
                  target="_blank"
                  className="flex items-center p-3 bg-white rounded-lg hover:bg-gray-50 transition-all duration-200 group"
                >
                  <div className="w-10 h-10 bg-orange-300 rounded-lg flex items-center justify-center mr-3 group-hover:scale-105 transition-transform">
                    <Hotel className="h-5 w-5 text-gray-800" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">Book Hotel</p>
                    <p className="text-xs text-gray-600">Find and reserve hotels</p>
                  </div>
                </NavLink>

                <NavLink
                  to="/support"
                  className="flex items-center p-3 bg-white rounded-lg hover:bg-gray-50 transition-all duration-200 group"
                >
                  <div className="w-10 h-10 bg-orange-300 rounded-lg flex items-center justify-center mr-3 group-hover:scale-105 transition-transform">
                    <Phone className="h-5 w-5 text-gray-800" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">Contact Support</p>
                    <p className="text-xs text-gray-600">Get help and assistance</p>
                  </div>
                </NavLink>

                <NavLink
                  to="/support/uploadAmount"
                  className="flex items-center p-3 bg-white rounded-lg hover:bg-gray-50 transition-all duration-200 group"
                >
                  <div className="w-10 h-10 bg-orange-300 rounded-lg flex items-center justify-center mr-3 group-hover:scale-105 transition-transform">
                    <DollarSign className="h-5 w-5 text-gray-800" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">Add Funds</p>
                    <p className="text-xs text-gray-600">Upload amount to wallet</p>
                  </div>
                </NavLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ECommerce