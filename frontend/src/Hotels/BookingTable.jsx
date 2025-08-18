import { useState } from "react"
import { motion } from "framer-motion"
import { Calendar, MapPin, Edit3, Trash2, Eye, CheckCircle, AlertCircle, ChevronDown, ChevronUp, LucideDelete } from "lucide-react"

const BookingTable = ({ bookings, onUpdate, onCancel, onViewDetails, loading, error }) => {
  const [sortField, setSortField] = useState("creationDate")
  const [sortDirection, setSortDirection] = useState("desc")
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "confirmed":
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case "cancelled":
        return <AlertCircle className="w-4 h-4 text-red-500" />
      default:
        return <AlertCircle className="w-4 h-4 text-blue-600" />
    }
  }

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "confirmed":
        return "text-green-600 bg-green-50 border-green-200"
      case "cancelled":
        return "text-red-600 bg-red-50 border-red-200"
      default:
        return "text-blue-600 bg-blue-50 border-blue-200"
    }
  }

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }

  const sortedBookings = [...bookings].sort((a, b) => {
    let aValue = a[sortField]
    let bValue = b[sortField]

    if (sortField === "hotel.name") {
      aValue = a.hotel?.name || ""
      bValue = b.hotel?.name || ""
    } else if (sortField === "amount") {
      aValue = Number.parseFloat(a.amount) || 0
      bValue = Number.parseFloat(b.amount) || 0
    }

    if (sortDirection === "asc") {
      return aValue > bValue ? 1 : -1
    } else {
      return aValue < bValue ? 1 : -1
    }
  })

  const totalPages = Math.ceil(sortedBookings.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedBookings = sortedBookings.slice(startIndex, startIndex + itemsPerPage)

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <ChevronDown className="w-4 h-4 text-gray-400" />
    return sortDirection === "asc" ? (
      <ChevronUp className="w-4 h-4 text-blue-600" />
    ) : (
      <ChevronDown className="w-4 h-4 text-blue-600" />
    )
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20 bg-white">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-blue-50 border border-blue-200 text-blue-700 px-6 py-4 rounded-lg flex items-center gap-3">
        <AlertCircle className="w-5 h-5 text-blue-600" />
        <span>{error}</span>
      </div>
    )
  }

  if (bookings.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-xl shadow-lg">
        <div className="bg-blue-50 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
          <Calendar className="w-12 h-12 text-blue-600" />
        </div>
        <h3 className="text-2xl font-semibold text-gray-800 mb-2">No bookings found</h3>
        <p className="text-gray-600 mb-6">Start planning your next adventure with Urbane Travels!</p>
        <a
          href="/hotels"
          className="inline-flex items-center bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors duration-200"
        >
          Browse Hotels
        </a>
      </div>
    )
  }

  return (
    <div className="space-y-8 px-4 py-6 max-w-7xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-blue-50 border-b border-gray-100">
              <tr>
                {[
                  { field: "reference", label: "Reference" },
                  { field: "hotel.name", label: "Hotel" },
                  { field: null, label: "Dates" },
                  { field: null, label: "Guest" },
                  { field: "status", label: "Status" },
                  { field: "amount", label: "Amount" },
                  { field: null, label: "Actions" },
                ].map((header, index) => (
                  <th
                    key={index}
                    className={`px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider ${
                      header.field ? "cursor-pointer hover:bg-blue-100 transition-colors duration-150" : ""
                    }`}
                    onClick={header.field ? () => handleSort(header.field) : undefined}
                  >
                    <div className="flex items-center space-x-1">
                      <span>{header.label}</span>
                      {header.field && <SortIcon field={header.field} />}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {paginatedBookings.map((booking, index) => (
                <motion.tr
                  key={booking.reference}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="hover:bg-blue-50/50 transition-colors duration-150"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">#{booking.reference}</div>
                   <div className="text-xs text-gray-500">
  {new Date(booking.creationDate).toISOString().split("T")[0]}
</div>

                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{booking.hotel?.name}</div>
                        <div className="text-xs text-gray-500 flex items-center space-x-1">
                          <MapPin className="w-3 h-3 text-orange-600" />
                          <span>{booking.hotel?.destinationName}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                   <div className="text-sm text-gray-900">
  {new Date(booking.hotel?.checkIn).toISOString().split("T")[0]}
</div>
<div className="text-xs text-gray-500">
  to {new Date(booking.hotel?.checkOut).toISOString().split("T")[0]}
</div>

                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {booking.holder?.name} {booking.holder?.surname}
                    </div>
                    <div className="text-xs text-gray-500">{booking.hotel?.rooms?.[0]?.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                        booking.status
                      )}`}
                    >
                      {getStatusIcon(booking.status)}
                      {booking.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">₹{booking.amount || "0"}</div>
                    <div className="text-xs text-gray-500">{booking.currency}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => onViewDetails(booking)}
                        className="text-blue-600 hover:text-blue-700 p-1 rounded transition-colors duration-150"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4 text-orange-600" />
                      </button>
                      {booking.modificationPolicies?.modification && booking.status !== "CANCELLED" && (
                        <button
                          onClick={() => onUpdate(booking)}
                          className="text-blue-600 hover:text-blue-700 p-1 rounded transition-colors duration-150"
                          title="Update Booking"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      )}
                      {booking.modificationPolicies?.cancellation && booking.status !== "CANCELLED" && (
                        <button
                          onClick={() => onCancel(booking.reference)}
                          className="text-red-500 hover:text-red-600 p-1 rounded transition-colors duration-150"
                          title="Cancel Booking"
                        >
                          <LucideDelete className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white px-6 py-4 rounded-xl shadow-sm border border-gray-100">
          <div className="text-sm text-gray-500">
            Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, bookings.length)} of {bookings.length} results
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`px-4 py-2 text-sm rounded-lg transition-colors duration-150 ${
                  currentPage === page ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default BookingTable