import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { Users, AlertCircle, ChevronDown, ChevronUp, MapPin, CheckCircle, X, Eye } from "lucide-react";
import { toast } from "react-hot-toast";
import { API_URL } from "../api/api"

const CustomerTable = () => {
  const [customers, setCustomers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortField, setSortField] = useState("reference");
  const [sortDirection, setSortDirection] = useState("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const itemsPerPage = 10;
  const navigate = useNavigate();

  useEffect(() => {
    const authToken = localStorage.getItem("authToken");
    const agentInfo = localStorage.getItem("agentInfo");

    if (!authToken || !agentInfo) {
      navigate("/login", { replace: true });
      return;
    }

    fetchCustomers();
    fetchGroups();
  }, [navigate]);

  const fetchCustomers = async () => {
    setLoading(true);
    setError(null);
    try {
      const authToken = localStorage.getItem("authToken");
      const agentInfo = JSON.parse(localStorage.getItem("agentInfo"));
      const agentUniqueKey = agentInfo?.agentUniqueKey || agentInfo?.code;

      if (!authToken || !agentUniqueKey) {
        throw new Error("Authentication details missing");
      }

      const response = await axios.get(`${API_URL}/api/hotels/customers`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
          "x-agent-unique-key": agentUniqueKey,
        },
      });
      setCustomers(response.data.customers || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load customer data.");
      toast.error(err.response?.data?.message || "Failed to load customer data.");
      if (err.response?.status === 401) {
        localStorage.removeItem("authToken");
        localStorage.removeItem("agentInfo");
        localStorage.removeItem("isAuthenticated");
        navigate("/login", { replace: true });
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchGroups = async () => {
    try {
      const authToken = localStorage.getItem("authToken");
      const agentInfo = JSON.parse(localStorage.getItem("agentInfo"));
      const agentUniqueKey = agentInfo?.agentUniqueKey || agentInfo?.code;

      if (!authToken || !agentUniqueKey) {
        throw new Error("Authentication details missing");
      }

      const response = await axios.get("${API_URL}/api/hotels/customer-groups", {
        headers: {
          Authorization: `Bearer ${authToken}`,
          "x-agent-unique-key": agentUniqueKey,
        },
      });
      setGroups(response.data.groups || []);
    } catch (err) {
      console.error("Failed to fetch groups:", err.message);
      toast.error(err.response?.data?.message || "Failed to fetch groups.");
      if (err.response?.status === 401) {
        localStorage.removeItem("authToken");
        localStorage.removeItem("agentInfo");
        localStorage.removeItem("isAuthenticated");
        navigate("/login", { replace: true });
      }
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "confirmed":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "cancelled":
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-blue-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "confirmed":
        return "text-green-600 bg-green-50 border-green-200";
      case "cancelled":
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

  const sortedCustomers = [...customers].sort((a, b) => {
    let aValue = a[sortField];
    let bValue = b[sortField];

    if (sortField === "holder.surname") {
      aValue = a.holder?.surname || "";
      bValue = b.holder?.surname || "";
    } else if (sortField === "hotel.name") {
      aValue = a.hotel?.name || "";
      bValue = b.hotel?.name || "";
    } else if (sortField === "amount") {
      aValue = Number.parseFloat(a.amount) || 0;
      bValue = Number.parseFloat(b.amount) || 0;
    } else if (sortField === "groupName") {
      aValue = a.groupName || "";
      bValue = b.groupName || "";
    }

    if (sortDirection === "asc") {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  const totalPages = Math.ceil(sortedCustomers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedCustomers = sortedCustomers.slice(startIndex, startIndex + itemsPerPage);

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <ChevronDown className="w-4 h-4 text-gray-400" />;
    return sortDirection === "asc" ? (
      <ChevronUp className="w-4 h-4 text-orange-500" />
    ) : (
      <ChevronDown className="w-4 h-4 text-orange-500" />
    );
  };

  const openModal = (customer) => {
    setSelectedCustomer(customer);
  };

  const closeModal = () => {
    setSelectedCustomer(null);
  };

  const formatDate = (isoDate) => {
    if (!isoDate) return "N/A";
    return new Date(isoDate).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-100 dark:bg-boxdark-2">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-orange-50 dark:bg-orange-900/50 border border-orange-200 dark:border-orange-700 text-orange-700 dark:text-orange-300 px-6 py-4 rounded-lg flex items-center gap-3">
        <AlertCircle className="w-5 h-5 text-orange-500" />
        <span>{error}</span>
      </div>
    );
  }

  if (customers.length === 0) {
    return (
      <div className="text-center py-20 bg-gray-100 dark:bg-boxdark-2">
        <div className="bg-orange-50 dark:bg-orange-900/50 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
          <Users className="w-12 h-12 text-orange-500" />
        </div>
        <h3 className="text-2xl font-semibold text-gray-800 dark:text-white mb-2">No customers found</h3>
        <p className="text-gray-600 dark:text-gray-300 mb-6">Start planning your next adventure with Urbane Travels!</p>
        <a
          href="/hotels"
          className="inline-flex items-center bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-md transition-colors"
        >
          Browse Hotels
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-gray-100 dark:bg-boxdark-2 text-gray-900 dark:text-bodydark">
      {/* Table */}
      <div className="bg-white dark:bg-boxdark rounded-xl shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100 dark:bg-boxdark-2 border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th
                  className="px-6 py-4 text-left text-xs font-medium text-gray-600 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-200 dark:hover:bg-boxdark transition-colors"
                  onClick={() => handleSort("reference")}
                >
                  <div className="flex items-center space-x-1">
                    <span>Reference</span>
                    <SortIcon field="reference" />
                  </div>
                </th>
                <th
                  className="px-6 py-4 text-left text-xs font-medium text-gray-600 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-200 dark:hover:bg-boxdark transition-colors"
                  onClick={() => handleSort("holder.surname")}
                >
                  <div className="flex items-center space-x-1">
                    <span>Holder Name</span>
                    <SortIcon field="holder.surname" />
                  </div>
                </th>
                <th
                  className="px-6 py-4 text-left text-xs font-medium text-gray-600 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-200 dark:hover:bg-boxdark transition-colors"
                  onClick={() => handleSort("hotel.name")}
                >
                  <div className="flex items-center space-x-1">
                    <span>Hotel</span>
                    <SortIcon field="hotel.name" />
                  </div>
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                  Dates
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                  Paxes
                </th>
                <th
                  className="px-6 py-4 text-left text-xs font-medium text-gray-600 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-200 dark:hover:bg-boxdark transition-colors"
                  onClick={() => handleSort("status")}
                >
                  <div className="flex items-center space-x-1">
                    <span>Status</span>
                    <SortIcon field="status" />
                  </div>
                </th>
                <th
                  className="px-6 py-4 text-left text-xs font-medium text-gray-600 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-200 dark:hover:bg-boxdark transition-colors"
                  onClick={() => handleSort("amount")}
                >
                  <div className="flex items-center space-x-1">
                    <span>Amount</span>
                    <SortIcon field="amount" />
                  </div>
                </th>
                <th
                  className="px-6 py-4 text-left text-xs font-medium text-gray-600 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-200 dark:hover:bg-boxdark transition-colors"
                  onClick={() => handleSort("groupName")}
                >
                  <div className="flex items-center space-x-1">
                    <span>Group</span>
                    <SortIcon field="groupName" />
                  </div>
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-boxdark divide-y divide-gray-200 dark:divide-gray-700">
              {paginatedCustomers.map((customer, index) => (
                <motion.tr
                  key={customer.reference}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="hover:bg-gray-50 dark:hover:bg-boxdark-2 transition-colors cursor-pointer"
                  onClick={() => openModal(customer)}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-800 dark:text-white">#{customer.reference}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">{formatDate(customer.creationDate)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-800 dark:text-white">
                      {customer.holder?.name || "N/A"} {customer.holder?.surname || ""}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">{customer.holder?.email || "N/A"}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div>
                        <div className="text-sm font-medium text-gray-800 dark:text-white">{customer.hotel?.name || "N/A"}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-300 flex items-center space-x-1">
                          <MapPin className="w-3 h-4 text-blue-500" />
                          <span>{customer.hotel?.destinationName || "N/A"}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-800 dark:text-white">{formatDate(customer.hotel?.checkIn)}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">to {formatDate(customer.hotel?.checkOut)}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-600 dark:text-gray-300">
                      {Array.isArray(customer.paxes) && customer.paxes.length ? (
                        customer.paxes.map((pax, i) => (
                          <span key={i}>
                            {pax.name || "N/A"} {pax.surname || ""} ({pax.type || "N/A"})
                            {i < customer.paxes.length - 1 ? ", " : ""}
                          </span>
                        ))
                      ) : (
                        "None"
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(
                        customer.status
                      )}`}
                    >
                      {getStatusIcon(customer.status)}
                      {customer.status || "N/A"}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-800 dark:text-white">₹{customer.amount || "0"}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">{customer.currency || "INR"}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-800 dark:text-white">{customer.groupName || "None"}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openModal(customer);
                      }}
                      className="text-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white dark:bg-boxdark px-6 py-3 rounded-xl shadow-md border border-gray-200 dark:border-gray-700">
          <div className="text-sm text-gray-600 dark:text-gray-300">
            Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, customers.length)} of {customers.length} results
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 text-sm bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`px-3 py-1 text-sm rounded-md transition-colors ${
                  currentPage === page ? "bg-orange-500 text-white" : "bg-gray-100 dark:bg-boxdark text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-boxdark-2"
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 text-sm bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Booking Details Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50" onClick={closeModal}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white dark:bg-boxdark rounded-2xl shadow-2xl max-w-4xl w-full max-h-[calc(100vh-80px)] overflow-y-auto scrollbar-hidden mt-20 mb-20"
            onClick={(e) => e.stopPropagation()}
          >
            <style>
              {`
                .scrollbar-hidden {
                  -ms-overflow-style: none;
                  scrollbar-width: none;
                }
                .scrollbar-hidden::-webkit-scrollbar {
                  display: none;
                }
              `}
            </style>
            <div className="flex justify-between items-center p-6 bg-blue-500 text-white rounded-t-2xl">
              <h2 className="text-2xl font-bold">Booking Details #{selectedCustomer.reference}</h2>
              <button onClick={closeModal} className="hover:text-gray-200">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-blue-500 dark:text-blue-400 mb-2">Holder</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Name</span>
                    <p className="text-gray-800 dark:text-white">
                      {selectedCustomer.holder?.name || "N/A"} {selectedCustomer.holder?.surname || ""}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Email</span>
                    <p className="text-gray-800 dark:text-white">{selectedCustomer.holder?.email || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Phone</span>
                    <p className="text-gray-800 dark:text-white">{selectedCustomer.holder?.phone || "N/A"}</p>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-blue-500 dark:text-blue-400 mb-2">Hotel</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Name</span>
                    <p className="text-gray-800 dark:text-white">{selectedCustomer.hotel?.name || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Code</span>
                    <p className="text-gray-800 dark:text-white">{selectedCustomer.hotel?.code || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Category</span>
                    <p className="text-gray-800 dark:text-white">
                      {selectedCustomer.hotel?.categoryName || "N/A"} ({selectedCustomer.hotel?.categoryCode || "N/A"})
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Destination</span>
                    <p className="text-gray-800 dark:text-white">
                      {selectedCustomer.hotel?.destinationName || "N/A"} ({selectedCustomer.hotel?.destinationCode || "N/A"})
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Zone</span>
                    <p className="text-gray-800 dark:text-white">
                      {selectedCustomer.hotel?.zoneName || "N/A"} ({selectedCustomer.hotel?.zoneCode || "N/A"})
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Coordinates</span>
                    <p className="text-gray-800 dark:text-white">
                      Lat: {selectedCustomer.hotel?.latitude || "N/A"}, Lng: {selectedCustomer.hotel?.longitude || "N/A"}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Check-In</span>
                    <p className="text-gray-800 dark:text-white">{formatDate(selectedCustomer.hotel?.checkIn)}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Check-Out</span>
                    <p className="text-gray-800 dark:text-white">{formatDate(selectedCustomer.hotel?.checkOut)}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Supplier</span>
                    <p className="text-gray-800 dark:text-white">
                      {selectedCustomer.hotel?.supplier?.name || "N/A"} (VAT: {selectedCustomer.hotel?.supplier?.vatNumber || "N/A"})
                    </p>
                  </div>
                </div>
                <div className="mt-4">
                  <span className="text-sm text-gray-600 dark:text-gray-300">Rooms</span>
                  {selectedCustomer.hotel?.rooms?.map((room, i) => (
                    <div key={i} className="ml-4 mt-2 border-l-2 border-blue-500 pl-4">
                      <p className="text-gray-800 dark:text-white">
                        Room {i + 1}: {room.name || "N/A"} ({room.code || "N/A"})
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">Status: {room.status || "N/A"}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        Paxes: {Array.isArray(room.paxes) && room.paxes.length ? room.paxes.map((p) => `${p.name} ${p.surname || ""} (${p.type})`).join(", ") : "None"}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="mt-4">
                  <span className="text-sm text-gray-600 dark:text-gray-300">Images</span>
                  <div className="grid grid-cols-4 gap-2 mt-2">
                    {selectedCustomer.hotel?.images?.length ? (
                      selectedCustomer.hotel.images.map((img, i) => (
                        <img key={i} src={img.path} alt={img.type} className="w-full h-24 object-cover rounded-md" />
                      ))
                    ) : (
                      <p className="text-gray-600 dark:text-gray-300">No images available</p>
                    )}
                  </div>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-blue-500 dark:text-blue-400 mb-2">Paxes</h3>
                <div className="space-y-2">
                  {Array.isArray(selectedCustomer.paxes) && selectedCustomer.paxes.length ? (
                    selectedCustomer.paxes.map((pax, i) => (
                      <div key={i} className="border-b border-gray-200 dark:border-gray-700 pb-2">
                        <p className="text-gray-800 dark:text-white">
                          {pax.name || "N/A"} {pax.surname || ""} ({pax.type || "N/A"})
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-300">Room ID: {pax.room_id || "N/A"}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-600 dark:text-gray-300">No paxes</p>
                  )}
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-blue-500 dark:text-blue-400 mb-2">Rates</h3>
                {selectedCustomer.rates?.length ? (
                  selectedCustomer.rates.map((rate, i) => (
                    <div key={i} className="mb-4 border-l-2 border-blue-500 pl-4">
                      <p className="text-gray-800 dark:text-white">Rate {i + 1}: {rate.rateClass || "N/A"}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        Net: ₹{rate.net || "0"} | Selling Rate: ₹{rate.sellingRate || "0"}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        Board: {rate.boardName || "N/A"} ({rate.boardCode || "N/A"})
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        Adults: {rate.adults || "0"} | Children: {rate.children || "0"}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">Comments: {rate.rateComments || "N/A"}</p>
                      <div className="mt-2">
                        <span className="text-sm text-gray-600 dark:text-gray-300">Cancellation Policies</span>
                        {rate.cancellationPolicies?.length ? (
                          rate.cancellationPolicies.map((policy, j) => (
                            <p key={j} className="text-sm text-gray-600 dark:text-gray-300 ml-4">
                              ₹{policy.amount || "0"} from {formatDate(policy.from)}
                            </p>
                          ))
                        ) : (
                          <p className="text-sm text-gray-600 dark:text-gray-300 ml-4">None</p>
                        )}
                      </div>
                      <div className="mt-2">
                        <span className="text-sm text-gray-600 dark:text-gray-300">Taxes</span>
                        {rate.taxes?.taxes?.length ? (
                          rate.taxes.taxes.map((tax, j) => (
                            <p key={j} className="text-sm text-gray-600 dark:text-gray-300 ml-4">
                              ₹{tax.amount || "0"} {tax.currency || "N/A"} ({tax.included ? "Included" : "Not Included"})
                            </p>
                          ))
                        ) : (
                          <p className="text-sm text-gray-600 dark:text-gray-300 ml-4">None</p>
                        )}
                      </div>
                      {rate.rateBreakDown?.rateSupplements?.length && (
                        <div className="mt-2">
                          <span className="text-sm text-gray-600 dark:text-gray-300">Supplements</span>
                          {rate.rateBreakDown.rateSupplements.map((sup, j) => (
                            <p key={j} className="text-sm text-gray-600 dark:text-gray-300 ml-4">
                              {sup.name || "N/A"}: ₹{sup.amount || "0"} ({sup.nights || "0"} nights, {sup.paxNumber || "0"} paxes)
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-gray-600 dark:text-gray-300">No rates</p>
                )}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-blue-500 dark:text-blue-400 mb-2">Other Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Status</span>
                    <p className="text-gray-800 dark:text-white">{selectedCustomer.status || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Creation Date</span>
                    <p className="text-gray-800 dark:text-white">{formatDate(selectedCustomer.creationDate) || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Remark</span>
                    <p className="text-gray-800 dark:text-white">{selectedCustomer.remark || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Invoice Company</span>
                    <p className="text-gray-800 dark:text-white">
                      {selectedCustomer.invoiceCompany?.company || "N/A"} ({selectedCustomer.invoiceCompany?.code || "N/A"})
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Modification Policies</span>
                    <p className="text-gray-800 dark:text-white">
                      Cancellation: {selectedCustomer.modificationPolicies?.cancellation ? "Allowed" : "Not Allowed"} | 
                      Modification: {selectedCustomer.modificationPolicies?.modification ? "Allowed" : "Not Allowed"}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Update Count</span>
                    <p className="text-gray-800 dark:text-white">{selectedCustomer.updateCount || "0"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">API Status</span>
                    <p className="text-gray-800 dark:text-white">{selectedCustomer.apiStatus || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Amount</span>
                    <p className="text-gray-800 dark:text-white">
                      ₹{selectedCustomer.amount || "0"} {selectedCustomer.currency || "INR"}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">Group</span>
                    <p className="text-gray-800 dark:text-white">
                      {selectedCustomer.groupName || "None"} ({selectedCustomer.groupId || "N/A"})
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={closeModal}
                className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default CustomerTable;