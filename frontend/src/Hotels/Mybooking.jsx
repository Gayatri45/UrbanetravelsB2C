"use client"
import { useState, useEffect } from "react"
import { Navigate, useNavigate } from "react-router-dom"
import axios from "axios"
import { BookOpen, AlertCircle, X } from "lucide-react"
import { toast } from "react-hot-toast"
import BookingTable from "./BookingTable"

const MyBookings = () => {
  const [bookings, setBookings] = useState([])
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [detailsModalOpen, setDetailsModalOpen] = useState(false)
  const [selectedBooking, setSelectedBooking] = useState(null)
  const [updateForm, setUpdateForm] = useState({
    name: "",
    surname: "",
    email: "",
    phone: "",
    checkIn: "",
    checkOut: "",
    remark: "",
  })
  const navigate = useNavigate()

  useEffect(() => {
    const authToken = localStorage.getItem("authToken")
    const agentInfo = localStorage.getItem("agentInfo")
    
    if (!authToken || !agentInfo) {
      navigate("/login", { replace: true })
      return
    }

    fetchBookings()
  }, [navigate])

  const fetchBookings = async () => {
    setLoading(true)
    setError(null)
    try {
      const authToken = localStorage.getItem("authToken")
      const agentInfo = JSON.parse(localStorage.getItem("agentInfo"))
      const agentUniqueKey = agentInfo?.agentUniqueKey || agentInfo?.code // Fallback to code if agentUniqueKey is missing

      if (!authToken || !agentUniqueKey) {
        throw new Error("Authentication details missing")
      }

      const response = await axios.get("http://localhost:3000/api/bookings", {
        headers: {
          Authorization: `Bearer ${authToken}`,
          "x-agent-unique-key": agentUniqueKey,
        },
      })
      setBookings(response.data.bookings || [])
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load bookings.")
      toast.error(err.response?.data?.message || "Failed to load bookings.")
      if (err.response?.status === 401) {
        localStorage.removeItem("authToken")
        localStorage.removeItem("agentInfo")
        localStorage.removeItem("isAuthenticated")
        navigate("/login", { replace: true })
      }
    } finally {
      setLoading(false)
    }
  }

  const openUpdateModal = (booking) => {
    setSelectedBooking(booking)
    setUpdateForm({
      name: booking.holder?.name || "",
      surname: booking.holder?.surname || "",
      email: booking.holder?.email || "",
      phone: booking.holder?.phone || "",
      checkIn: booking.hotel?.checkIn || "",
      checkOut: booking.hotel?.checkOut || "",
      remark: booking.remark || "",
    })
    setModalOpen(true)
  }

  const openDetailsModal = (booking) => {
    setSelectedBooking(booking)
    setDetailsModalOpen(true)
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    setError(null)
    try {
      const authToken = localStorage.getItem("authToken")
      const agentInfo = JSON.parse(localStorage.getItem("agentInfo"))
      const agentUniqueKey = agentInfo?.agentUniqueKey || agentInfo?.code

      if (!authToken || !agentUniqueKey) {
        throw new Error("Authentication details missing")
      }

      await axios.put(
        `http://localhost:3000/api/bookings/${selectedBooking.reference}`,
        {
          holder: {
            name: updateForm.name,
            surname: updateForm.surname,
            email: updateForm.email,
            phone: updateForm.phone,
          },
          checkIn: updateForm.checkIn,
          checkOut: updateForm.checkOut,
          remark: updateForm.remark,
        },
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
            "x-agent-unique-key": agentUniqueKey,
          },
        }
      )
      setModalOpen(false)
      fetchBookings()
      toast.success("Booking updated successfully!")
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update booking.")
      toast.error(err.response?.data?.message || "Failed to update booking.")
      if (err.response?.status === 401) {
        localStorage.removeItem("authToken")
        localStorage.removeItem("agentInfo")
        localStorage.removeItem("isAuthenticated")
        navigate("/login", { replace: true })
      }
    }
  }

  const handleCancel = async (bookingId) => {
    if (!window.confirm(`Are you sure you want to cancel booking ${bookingId}?`)) return
    setError(null)
    try {
      const authToken = localStorage.getItem("authToken")
      const agentInfo = JSON.parse(localStorage.getItem("agentInfo"))
      const agentUniqueKey = agentInfo?.agentUniqueKey || agentInfo?.code

      if (!authToken || !agentUniqueKey) {
        throw new Error("Authentication details missing")
      }

      await axios.delete(`http://localhost:3000/api/bookings/${bookingId}`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
          "x-agent-unique-key": agentUniqueKey,
        },
      })
      fetchBookings()
      toast.success("Booking cancelled successfully!")
    } catch (err) {
      setError(err.response?.data?.message || "Failed to cancel booking.")
      toast.error(err.response?.data?.message || "Failed to cancel booking.")
      if (err.response?.status === 401) {
        localStorage.removeItem("authToken")
        localStorage.removeItem("agentInfo")
        localStorage.removeItem("isAuthenticated")
        navigate("/login", { replace: true })
      }
    }
  }

  const handleInputChange = (e) => {
    setUpdateForm({ ...updateForm, [e.target.name]: e.target.value })
  }

  if (!localStorage.getItem("authToken") || !localStorage.getItem("agentInfo")) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="flex items-center gap-3 bg-white px-6 py-4 border-b border-blue-500 shadow-sm">
        <BookOpen className="h-6 w-6 text-blue-600" />
        <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
      </header>
      <main className="p-6 max-w-7xl mx-auto">
        {error && (
          <div className="bg-blue-50 border border-blue-200 text-blue-700 px-6 py-4 rounded-lg flex items-center gap-3 mb-6">
            <AlertCircle className="w-5 h-5 text-blue-600" />
            <span>{error}</span>
          </div>
        )}
        <BookingTable
          bookings={bookings}
          onUpdate={openUpdateModal}
          onCancel={handleCancel}
          onViewDetails={openDetailsModal}
          loading={loading}
          error={error}
        />
      </main>

      {/* Update Modal */}
      {modalOpen && (
        <div className="fixed inset-0 backdrop-blur-md/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto shadow-2xl border border-blue-500">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Update Booking #{selectedBooking?.reference}</h2>
              <button onClick={() => setModalOpen(false)} className="text-gray-500 hover:text-gray-700 transition-colors duration-150">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">First Name</label>
                  <input
                    type="text"
                    name="name"
                    value={updateForm.name}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Last Name</label>
                  <input
                    type="text"
                    name="surname"
                    value={updateForm.surname}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  value={updateForm.email}
                  onChange={handleInputChange}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Phone</label>
                <input
                  type="tel"
                  name="phone"
                  value={updateForm.phone}
                  onChange={handleInputChange}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Check-in</label>
                  <input
                    type="date"
                    name="checkIn"
                    value={updateForm.checkIn}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Check-out</label>
                  <input
                    type="date"
                    name="checkOut"
                    value={updateForm.checkOut}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Remarks</label>
                <textarea
                  name="remark"
                  value={updateForm.remark}
                  onChange={handleInputChange}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors duration-150"
                  rows="3"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg transition-colors duration-150"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-150"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {detailsModalOpen && (
        <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-8 max-h-[70vh] overflow-y-auto shadow-2xl border border-blue-500">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Booking Details #{selectedBooking?.reference}</h2>
              <button onClick={() => setDetailsModalOpen(false)} className="text-gray-500 hover:text-gray-700 transition-colors duration-150">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-6">
              <div className="bg-white rounded-lg p-6 border border-blue-500">
                <h3 className="text-lg font-semibold text-blue-600 mb-4">Booking Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-900">
                  <div>
                    <span className="text-sm text-gray-500">Reference</span>
                    <p>{selectedBooking?.reference}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Guest</span>
                    <p>{selectedBooking?.holder?.name} {selectedBooking?.holder?.surname}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Creation Date</span>
                    <p>{new Date(selectedBooking?.creationDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Status</span>
                    <p>{selectedBooking?.status}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Amount</span>
                    <p>₹{selectedBooking?.amount || "0"} {selectedBooking?.currency}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg p-6 border border-blue-500">
                <h3 className="text-lg font-semibold text-blue-600 mb-4">Hotel Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-900">
                  <div>
                    <span className="text-sm text-gray-500">Name</span>
                    <p>{selectedBooking?.hotel?.name}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Destination</span>
                    <p>{selectedBooking?.hotel?.destinationName}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Check-in</span>
                    <p>{new Date(selectedBooking?.hotel?.checkIn).toISOString().split("T")[0]}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Check-out</span>
                    <p>{new Date(selectedBooking?.hotel?.checkOut).toISOString().split("T")[0]}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Room</span>
                    <p>{selectedBooking?.hotel?.rooms?.[0]?.name || "N/A"}</p>
                  </div>
                </div>
              </div>
              {selectedBooking?.remark && (
                <div className="bg-white rounded-lg p-6 border border-blue-500">
                  <h3 className="text-lg font-semibold text-blue-600 mb-4">Remarks</h3>
                  <p className="text-gray-900">{selectedBooking?.remark}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MyBookings