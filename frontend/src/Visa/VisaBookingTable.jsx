import { useState } from "react";
import { motion } from "framer-motion";
import { Calendar, MapPin, Edit3, LucideDelete, Eye, CheckCircle, AlertCircle, ChevronDown, ChevronUp } from "lucide-react";

const VisaBookingTable = ({ applications, onUpdate, onCancel, onViewDetails, loading, error }) => {
  const [sortField, setSortField] = useState("booking.createdAt");
  const [sortDirection, setSortDirection] = useState("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "approved":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "cancelled":
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      case "pending":
        return <AlertCircle className="w-4 h-4 text-blue-600" />;
      case "rejected":
        return <AlertCircle className="w-4 h-4 text-red-600" />;
      default:
        return <AlertCircle className="w-4 h-4 text-blue-600" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "approved":
        return "text-green-600 bg-green-50 border-green-200";
      case "cancelled":
        return "text-red-600 bg-red-50 border-red-200";
      case "pending":
        return "text-blue-600 bg-blue-50 border-blue-200";
      case "rejected":
        return "text-red-600 bg-red-50 border-red-200";
      default:
        return "text-blue-600 bg-blue-50 border-blue-200";
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const sortedApplications = [...applications].sort((a, b) => {
    let aValue, bValue;

    if (sortField === "booking.createdAt") {
      aValue = new Date(a.booking.createdAt).getTime();
      bValue = new Date(b.booking.createdAt).getTime();
    } else if (sortField === "traveller.first_name") {
      aValue = a.travellers[0]?.first_name || "";
      bValue = b.travellers[0]?.first_name || "";
    } else if (sortField === "booking.visaCountry") {
      aValue = a.booking.visaCountry || "";
      bValue = b.booking.visaCountry || "";
    } else if (sortField === "booking.visaDate") {
      aValue = new Date(a.booking.visaDate).getTime();
      bValue = new Date(b.booking.visaDate).getTime();
    } else if (sortField === "booking.total") {
      aValue = Number.parseFloat(a.booking.total) || 0;
      bValue = Number.parseFloat(b.booking.total) || 0;
    } else if (sortField === "booking.status") {
      aValue = a.booking.status || "";
      bValue = b.booking.status || "";
    }

    if (sortDirection === "asc") {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  const totalPages = Math.ceil(sortedApplications.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedApplications = sortedApplications.slice(startIndex, startIndex + itemsPerPage);

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <ChevronDown className="w-4 h-4 text-gray-400" />;
    return sortDirection === "asc" ? (
      <ChevronUp className="w-4 h-4 text-blue-600" />
    ) : (
      <ChevronDown className="w-4 h-4 text-blue-600" />
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20 bg-white">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-blue-50 border border-blue-200 text-blue-700 px-6 py-4 rounded-lg flex items-center gap-3">
        <AlertCircle className="w-5 h-5 text-blue-600" />
        <span>{error}</span>
      </div>
    );
  }

  if (applications.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-xl shadow-lg">
        <div className="bg-blue-50 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
          <Calendar className="w-12 h-12 text-blue-600" />
        </div>
        <h3 className="text-2xl font-semibold text-gray-800 mb-2">No visa applications found</h3>
        <p className="text-gray-600 mb-6">Start applying for visas with Urbane Travels!</p>
        <a
          href="/visa"
          className="inline-flex items-center bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors duration-200"
        >
          Apply for Visa
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-8 px-4 py-6 max-w-7xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-blue-50 border-b border-gray-100">
              <tr>
                {[
                  { field: "booking.applicationId", label: "Application ID" },
                  { field: "traveller.first_name", label: "Traveller" },
                  { field: "booking.visaCountry", label: "Country" },
                  { field: "booking.visaDate", label: "Travel Date" },
                  { field: "booking.status", label: "Status" },
                  { field: "booking.total", label: "Amount" },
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
              {paginatedApplications.map((application, index) => (
                <motion.tr
                  key={application.booking.applicationId}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="hover:bg-blue-50/50 transition-colors duration-150"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">#{application.booking.applicationId}</div>
                    <div className="text-xs text-gray-500">
                      {new Date(application.booking.createdAt).toISOString().split("T")[0]}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {application.travellers[0]
                            ? `${application.travellers[0].first_name} ${application.travellers[0].surname}`
                            : "N/A"}
                          {application.booking.noOfTravellers > 1 &&
                            ` (+${application.booking.noOfTravellers - 1})`}
                        </div>
                        <div className="text-xs text-gray-500">
                          {application.travellers[0]?.passport_number || "N/A"}
                        </div>
                        <div className="text-xs text-gray-500">{application.travellers[0]?.email_id || "N/A"}</div>
                        <div className="text-xs text-gray-500">{application.travellers[0]?.phone_no || "N/A"}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{application.booking.visaCountry || "N/A"}</div>
                    <div className="text-xs text-gray-500 flex items-center space-x-1">
                      <MapPin className="w-3 h-3 text-orange-600" />
                      <span>{application.booking.visaType}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {new Date(application.booking.visaDate).toISOString().split("T")[0]}
                    </div>
                    <div className="text-xs text-gray-500">{application.booking.visaValidity}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                        application.booking.status
                      )}`}
                    >
                      {getStatusIcon(application.booking.status)}
                      {application.booking.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      ₹{application.booking.total?.toFixed(2) || "0.00"}
                    </div>
                    <div className="text-xs text-gray-500">INR</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => onViewDetails(application)}
                        className="text-blue-600 hover:text-blue-700 p-1 rounded transition-colors duration-150"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4 text-orange-600" />
                      </button>
                      <button
                        onClick={() => onUpdate(application)}
                        className="text-blue-600 hover:text-blue-700 p-1 rounded transition-colors duration-150"
                        title="Update Application"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      {application.booking.status !== "Cancelled" && (
                        <button
                          onClick={() => onCancel(application.booking.applicationId)}
                          className="text-red-500 hover:text-red-600 p-1 rounded transition-colors duration-150"
                          title="Cancel Application"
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
            Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, applications.length)} of{" "}
            {applications.length} results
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
  );
};

export default VisaBookingTable;