"use client";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { Users, AlertCircle, ChevronDown, ChevronUp, MapPin, CheckCircle, X, Eye, Users as GroupIcon, Plus, Edit2, Search } from "lucide-react";
import { toast } from "react-hot-toast";

const GroupPage = () => {
  const [groups, setGroups] = useState([]);
  const [groupBookings, setGroupBookings] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortField, setSortField] = useState("reference");
  const [sortDirection, setSortDirection] = useState("desc");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [groupAction, setGroupAction] = useState("create");
  const [groupForm, setGroupForm] = useState({ group_id: "", group_name: "", bookingIds: [] });
  const [allBookings, setAllBookings] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const authToken = localStorage.getItem("authToken");
    const agentInfo = localStorage.getItem("agentInfo");

    if (!authToken || !agentInfo) {
      navigate("/login", { replace: true });
      return;
    }

    fetchGroups();
    fetchAllBookings();
  }, [navigate]);

  const fetchGroups = async () => {
    setLoading(true);
    setError(null);
    try {
      const authToken = localStorage.getItem("authToken");
      const agentInfo = JSON.parse(localStorage.getItem("agentInfo"));
      const agentUniqueKey = agentInfo?.agentUniqueKey || agentInfo?.code;

      if (!authToken || !agentUniqueKey) {
        throw new Error("Authentication details missing");
      }

      const response = await axios.get("http://localhost:3000/api/customer-groups", {
        headers: {
          Authorization: `Bearer ${authToken}`,
          "x-agent-unique-key": agentUniqueKey,
        },
      });
      const fetchedGroups = response.data.groups || [];
      const mappedGroups = fetchedGroups.map((g) => ({
        groupId: g.group_id,
        groupName: g.group_name,
        bookingCount: g.booking_count,
      }));
      setGroups(mappedGroups);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load groups.");
      toast.error(err.response?.data?.message || "Failed to load groups.");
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

  const fetchAllBookings = async () => {
    try {
      const authToken = localStorage.getItem("authToken");
      const agentInfo = JSON.parse(localStorage.getItem("agentInfo"));
      const agentUniqueKey = agentInfo?.agentUniqueKey || agentInfo?.code;

      if (!authToken || !agentUniqueKey) {
        throw new Error("Authentication details missing");
      }

      const response = await axios.get("http://localhost:3000/api/bookings", {
        headers: {
          Authorization: `Bearer ${authToken}`,
          "x-agent-unique-key": agentUniqueKey,
        },
      });
      // Parse paxes if stringified
      const parsedBookings = response.data.bookings.map((booking) => {
        let paxes = booking.paxes;
        if (typeof paxes === 'string') {
          try {
            paxes = JSON.parse(paxes);
          } catch (e) {
            console.error(`Failed to parse paxes for booking ${booking.reference}:`, paxes);
            paxes = [];
          }
        }
        if (!Array.isArray(paxes)) {
          console.warn(`Paxes is not an array for booking ${booking.reference}:`, paxes);
          paxes = [];
        }
        return { ...booking, paxes };
      });
      setAllBookings(parsedBookings);
    } catch (err) {
      console.error("Failed to fetch all bookings:", err.message);
      toast.error(err.response?.data?.message || "Failed to fetch bookings.");
      if (err.response?.status === 401) {
        localStorage.removeItem("authToken");
        localStorage.removeItem("agentInfo");
        localStorage.removeItem("isAuthenticated");
        navigate("/login", { replace: true });
      }
    }
  };

  const fetchGroupBookings = async (groupId) => {
    try {
      const authToken = localStorage.getItem("authToken");
      const agentInfo = JSON.parse(localStorage.getItem("agentInfo"));
      const agentUniqueKey = agentInfo?.agentUniqueKey || agentInfo?.code;

      if (!authToken || !agentUniqueKey) {
        throw new Error("Authentication details missing");
      }

      const response = await axios.get(`http://localhost:3000/api/group/${groupId}`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
          "x-agent-unique-key": agentUniqueKey,
        },
      });
      // Parse paxes if stringified
      const parsedBookings = response.data.bookings.map((booking) => {
        let paxes = booking.paxes;
        if (typeof paxes === 'string') {
          try {
            paxes = JSON.parse(paxes);
          } catch (e) {
            console.error(`Failed to parse paxes for booking ${booking.reference}:`, paxes);
            paxes = [];
          }
        }
        if (!Array.isArray(paxes)) {
          console.warn(`Paxes is not an array for booking ${booking.reference}:`, paxes);
          paxes = [];
        }
        return { ...booking, paxes };
      });
      setGroupBookings((prev) => ({
        ...prev,
        [groupId]: parsedBookings,
      }));
    } catch (err) {
      console.error(`Failed to fetch bookings for group ${groupId}:`, err.message);
      toast.error(err.response?.data?.message || `Failed to fetch bookings for group ${groupId}.`);
      if (err.response?.status === 401) {
        localStorage.removeItem("authToken");
        localStorage.removeItem("agentInfo");
        localStorage.removeItem("isAuthenticated");
        navigate("/login", { replace: true });
      }
    }
  };

  const handleGroupAction = async (e) => {
    e.preventDefault();
    if (groupForm.bookingIds.length < 5) {
      setError("A group must have at least 5 bookings.");
      toast.error("A group must have at least 5 bookings.");
      return;
    }
    try {
      const authToken = localStorage.getItem("authToken");
      const agentInfo = JSON.parse(localStorage.getItem("agentInfo"));
      const agentUniqueKey = agentInfo?.agentUniqueKey || agentInfo?.code;

      if (!authToken || !agentUniqueKey) {
        throw new Error("Authentication details missing");
      }

      const response = await axios.post(
        "http://localhost:3000/api/customer-groups",
        {
          action: groupAction,
          group_name: groupForm.group_name,
          booking_ids: groupForm.bookingIds,
        },
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
            "x-agent-unique-key": agentUniqueKey,
          },
        }
      );

      const updatedGroups = response.data.groups || [];
      setGroups(updatedGroups.map(g => ({
        groupId: g.group_id,
        groupName: g.group_name,
        bookingCount: g.booking_count,
      })));

      setGroupBookings({});
      await fetchAllBookings();
      await Promise.all(updatedGroups.map(async (group) => await fetchGroupBookings(group.group_id)));

      setGroupModalOpen(false);
      setGroupForm({ group_id: "", group_name: "", bookingIds: [] });
      setSearchQuery("");
      setSelectedGroupId(null);
      toast.success(`${groupAction === "create" ? "Group created" : "Group updated"} successfully!`);
    } catch (err) {
      const errorMessage = err.response?.data?.error || `Failed to ${groupAction} group.`;
      setError(errorMessage);
      toast.error(errorMessage);
      if (err.response?.status === 401) {
        localStorage.removeItem("authToken");
        localStorage.removeItem("agentInfo");
        localStorage.removeItem("isAuthenticated");
        navigate("/login", { replace: true });
      }
    }
  };

  const openGroupModal = (action, group = null) => {
    if (action === "create" && allBookings.filter((b) => !b.groupId).length < 5) {
      setError("At least 5 ungrouped bookings are required to create a group.");
      toast.error("At least 5 ungrouped bookings are required to create a group.");
      return;
    }
    setGroupAction(action);
    if (action === "edit" && group) {
      setGroupForm({
        group_id: group.groupId,
        group_name: group.groupName,
        bookingIds: groupBookings[group.groupId]?.map((b) => b.reference) || [],
      });
    } else {
      setGroupForm({ group_id: "", group_name: "", bookingIds: [] });
    }
    setSearchQuery("");
    setGroupModalOpen(true);
  };

  const handleAddBooking = (bookingId) => {
    setGroupForm((prev) => ({
      ...prev,
      bookingIds: prev.bookingIds.includes(bookingId)
        ? prev.bookingIds.filter((id) => id !== bookingId)
        : [...prev.bookingIds, bookingId],
    }));
  };

  const handleGroupClick = async (groupId) => {
    setSelectedGroupId(groupId);
    await fetchGroupBookings(groupId);
  };

  const filteredBookings = allBookings
    .filter((booking) => {
      if (groupAction === "edit") {
        return (
          !booking.groupId ||
          booking.groupId === groupForm.group_id ||
          groupForm.bookingIds.includes(booking.reference)
        );
      }
      return !booking.groupId;
    })
    .filter((booking) =>
      searchQuery
        ? `${booking.reference} ${booking.holder?.name || ""} ${booking.holder?.surname || ""}`
            .toLowerCase()
            .includes(searchQuery.toLowerCase())
        : true
    );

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
        return "text-green-700 bg-green-100 border-green-300";
      case "cancelled":
        return "text-red-700 bg-red-100 border-red-300";
      default:
        return "text-blue-700 bg-blue-100 border-blue-300";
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

  const sortBookings = (bookings) => {
    return [...bookings].sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      if (sortField === "holder.surname") {
        aValue = a.holder?.surname || "";
        bValue = b.holder?.surname || "";
      } else if (sortField === "hotel.name") {
        aValue = a.hotel?.name || "";
        bValue = b.hotel?.name || "";
      } else if (sortField === "amount") {
        aValue = parseFloat(a.amount) || 0;
        bValue = parseFloat(b.amount) || 0;
      }

      if (sortDirection === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <ChevronDown className="w-4 h-4 text-gray-400" />;
    return sortDirection === "asc" ? (
      <ChevronUp className="w-4 h-4 text-blue-500" />
    ) : (
      <ChevronDown className="w-4 h-4 text-blue-500" />
    );
  };

  const openModal = (booking) => {
    setSelectedBooking(booking);
  };

  const closeModal = () => {
    setSelectedBooking(null);
  };

  const formatDate = (isoDate) => {
    if (!isoDate) return "N/A";
    return new Date(isoDate).toLocaleDateString("en-US", {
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
      <div className="bg-red-50 dark:bg-red-900/50 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-300 px-6 py-4 rounded-lg flex items-center gap-3">
        <AlertCircle className="w-5 h-5 text-red-500 dark:text-red-400" />
        <span>{error}</span>
      </div>
    );
  }

  return (
    <div className="bg-gray-100 dark:bg-boxdark-2 text-gray-900 dark:text-bodydark">
      <div className="bg-white dark:bg-boxdark rounded-xl shadow-md p-6">
        {/* Group List */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap gap-2">
            {groups.length > 0 ? (
              groups.map((group) => (
                <div key={group.groupId} className="flex items-center gap-2">
                  <button
                    onClick={() => handleGroupClick(group.groupId)}
                    className={`inline-flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      selectedGroupId === group.groupId
                        ? "bg-blue-500 text-white"
                        : "bg-gray-200 dark:bg-boxdark-2 text-gray-700 dark:text-gray-300 hover:bg-blue-100 dark:hover:bg-blue-900/50"
                    }`}
                  >
                    <GroupIcon className="w-4 h-4 mr-2" />
                    {group.groupName} ({groupBookings[group.groupId]?.length || 0})
                  </button>
                  <button
                    onClick={() => openGroupModal("edit", group)}
                    className="text-blue-500 hover:text-blue-600 dark:hover:text-blue-400"
                    title="Edit Group"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            ) : (
              <div className="text-gray-600 dark:text-gray-400 text-sm flex items-center gap-2">
                <GroupIcon className="w-5 h-5 text-blue-500" />
                {allBookings.filter((b) => !b.groupId).length < 5
                  ? "Need 5+ ungrouped bookings to create a group."
                  : "No groups yet. Create one!"}
              </div>
            )}
          </div>
          {allBookings.filter((b) => !b.groupId).length >= 5 && (
            <button
              onClick={() => openGroupModal("create")}
              className="inline-flex items-center bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md text-sm transition-colors"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Group
            </button>
          )}
        </div>

        {/* Bookings Table */}
        {selectedGroupId && groupBookings[selectedGroupId]?.length ? (
          <>
            <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-6">
              {groups.find((g) => g.groupId === selectedGroupId)?.groupName} Bookings
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-100 dark:bg-boxdark-2 text-gray-600 dark:text-gray-300 uppercase text-xs">
                  <tr>
                    <th
                      className="px-6 py-3 cursor-pointer hover:bg-gray-200 dark:hover:bg-boxdark transition-colors"
                      onClick={() => handleSort("reference")}
                    >
                      <div className="flex items-center gap-1">
                        Reference
                        <SortIcon field="reference" />
                      </div>
                    </th>
                    <th
                      className="px-6 py-3 cursor-pointer hover:bg-gray-200 dark:hover:bg-boxdark transition-colors"
                      onClick={() => handleSort("holder.surname")}
                    >
                      <div className="flex items-center gap-1">
                        Holder
                        <SortIcon field="holder.surname" />
                      </div>
                    </th>
                    <th
                      className="px-6 py-3 cursor-pointer hover:bg-gray-200 dark:hover:bg-boxdark transition-colors"
                      onClick={() => handleSort("hotel.name")}
                    >
                      <div className="flex items-center gap-1">
                        Hotel
                        <SortIcon field="hotel.name" />
                      </div>
                    </th>
                    <th className="px-6 py-3">Dates</th>
                    <th className="px-6 py-3">Paxes</th>
                    <th
                      className="px-6 py-3 cursor-pointer hover:bg-gray-200 dark:hover:bg-boxdark transition-colors"
                      onClick={() => handleSort("status")}
                    >
                      <div className="flex items-center gap-1">
                        Status
                        <SortIcon field="status" />
                      </div>
                    </th>
                    <th
                      className="px-6 py-3 cursor-pointer hover:bg-gray-200 dark:hover:bg-boxdark transition-colors"
                      onClick={() => handleSort("amount")}
                    >
                      <div className="flex items-center gap-1">
                        Amount
                        <SortIcon field="amount" />
                      </div>
                    </th>
                    <th className="px-6 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {sortBookings(groupBookings[selectedGroupId]).map((booking, index) => (
                    <motion.tr
                      key={booking.reference}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="hover:bg-gray-50 dark:hover:bg-boxdark-2 transition-colors cursor-pointer"
                      onClick={() => openModal(booking)}
                    >
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-800 dark:text-white">#{booking.reference}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{formatDate(booking.creationDate)}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-800 dark:text-white">
                          {booking.holder?.name || "N/A"} {booking.holder?.surname || ""}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{booking.holder?.email || "N/A"}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-800 dark:text-white">{booking.hotel?.name || "N/A"}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-blue-500" />
                          {booking.hotel?.destinationName || "N/A"}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-800 dark:text-white">{formatDate(booking.hotel?.checkIn)}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">to {formatDate(booking.hotel?.checkOut)}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                        {Array.isArray(booking.paxes) && booking.paxes.length ? (
                          booking.paxes.map((pax, i) => (
                            <span key={i}>
                              {pax.name || "N/A"} {pax.surname || ""} ({pax.type || "N/A"})
                              {i < booking.paxes.length - 1 ? ", " : ""}
                            </span>
                          ))
                        ) : (
                          "None"
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(
                            booking.status
                          )}`}
                        >
                          {getStatusIcon(booking.status)}
                          {booking.status || "N/A"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-800 dark:text-white">₹{booking.amount || "0"}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{booking.currency || "INR"}</div>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openModal(booking);
                          }}
                          className="text-blue-500 hover:text-blue-600 dark:hover:text-blue-400"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="text-center py-10 text-gray-600 dark:text-gray-400">
            {selectedGroupId ? "No bookings in this group." : "Select a group to view its bookings."}
          </div>
        )}
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 backdrop-blur-md bg-opacity-60 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white dark:bg-boxdark rounded-2xl shadow-2xl max-w-4xl w-full max-h-[calc(100vh-70px)] mt-30 mb-20 overflow-y-auto scrollbar-hidden"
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
              <h2 className="text-2xl font-bold">Booking #{selectedBooking.reference}</h2>
              <button onClick={closeModal} className="hover:text-gray-200">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-blue-600 dark:text-blue-400 mb-2">Holder</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Name</span>
                    <p className="text-gray-800 dark:text-white">
                      {selectedBooking.holder?.name || "N/A"} {selectedBooking.holder?.surname || ""}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Email</span>
                    <p className="text-gray-800 dark:text-white">{selectedBooking.holder?.email || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Phone</span>
                    <p className="text-gray-800 dark:text-white">{selectedBooking.holder?.phone || "N/A"}</p>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-blue-600 dark:text-blue-400 mb-2">Hotel</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Name</span>
                    <p className="text-gray-800 dark:text-white">{selectedBooking.hotel?.name || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Code</span>
                    <p className="text-gray-800 dark:text-white">{selectedBooking.hotel?.code || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Category</span>
                    <p className="text-gray-800 dark:text-white">
                      {selectedBooking.hotel?.categoryName || "N/A"} ({selectedBooking.hotel?.categoryCode || "N/A"})
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Destination</span>
                    <p className="text-gray-800 dark:text-white">
                      {selectedBooking.hotel?.destinationName || "N/A"} ({selectedBooking.hotel?.destinationCode || "N/A"})
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Zone</span>
                    <p className="text-gray-800 dark:text-white">
                      {selectedBooking.hotel?.zoneName || "N/A"} ({selectedBooking.hotel?.zoneCode || "N/A"})
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Coordinates</span>
                    <p className="text-gray-800 dark:text-white">
                      Lat: {selectedBooking.hotel?.latitude || "N/A"}, Lng: {selectedBooking.hotel?.longitude || "N/A"}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Check-In</span>
                    <p className="text-gray-800 dark:text-white">{formatDate(selectedBooking.hotel?.checkIn)}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Check-Out</span>
                    <p className="text-gray-800 dark:text-white">{formatDate(selectedBooking.hotel?.checkOut)}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Supplier</span>
                    <p className="text-gray-800 dark:text-white">
                      {selectedBooking.hotel?.supplier?.name || "N/A"} (VAT: {selectedBooking.hotel?.supplier?.vatNumber || "N/A"})
                    </p>
                  </div>
                </div>
                <div className="mt-4">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Rooms</span>
                  {selectedBooking.hotel?.rooms?.map((room, i) => (
                    <div key={i} className="ml-4 mt-2 border-l-2 border-blue-400 pl-4">
                      <p className="text-gray-800 dark:text-white">
                        Room {i + 1}: {room.name || "N/A"} ({room.code || "N/A"})
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Status: {room.status || "N/A"}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Paxes: {room.paxes?.length ? room.paxes.map((p) => `${p.name} ${p.surname || ""} (${p.type})`).join(", ") : "None"}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="mt-4">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Images</span>
                  <div className="grid grid-cols-4 gap-2 mt-2">
                    {selectedBooking.hotel?.images?.length ? (
                      selectedBooking.hotel.images.map((img, i) => (
                        <img key={i} src={img.path} alt={img.type} className="w-full h-24 object-cover rounded-md" />
                      ))
                    ) : (
                      <p className="text-gray-500 dark:text-gray-400 text-sm">No images available</p>
                    )}
                  </div>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-blue-600 dark:text-blue-400 mb-2">Paxes</h3>
                <div className="space-y-2">
                  {Array.isArray(selectedBooking.paxes) && selectedBooking.paxes.length ? (
                    selectedBooking.paxes.map((pax, i) => (
                      <div key={i} className="border-b border-gray-200 dark:border-gray-700 pb-2">
                        <p className="text-gray-800 dark:text-white">
                          {pax.name || "N/A"} {pax.surname || ""} ({pax.type || "N/A"})
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Room ID: {pax.room_id || "N/A"}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 dark:text-gray-400 text-sm">No paxes</p>
                  )}
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-blue-600 dark:text-blue-400 mb-2">Rates</h3>
                {selectedBooking.rates?.length ? (
                  selectedBooking.rates.map((rate, i) => (
                    <div key={i} className="mb-4 border-l-2 border-blue-400 pl-4">
                      <p className="text-gray-800 dark:text-white">Rate {i + 1}: {rate.rateClass || "N/A"}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Net: ₹{rate.net || "0"} | Selling Rate: ₹{rate.sellingRate || "0"}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Board: {rate.boardName || "N/A"} ({rate.boardCode || "N/A"})
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Adults: {rate.adults || "0"} | Children: {rate.children || "0"}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Comments: {rate.rateComments || "N/A"}</p>
                      <div className="mt-2">
                        <span className="text-sm text-gray-500 dark:text-gray-400">Cancellation Policies</span>
                        {rate.cancellationPolicies?.length ? (
                          rate.cancellationPolicies.map((policy, j) => (
                            <p key={j} className="text-sm text-gray-500 dark:text-gray-400 ml-4">
                              ₹{policy.amount || "0"} from {formatDate(policy.from)}
                            </p>
                          ))
                        ) : (
                          <p className="text-sm text-gray-500 dark:text-gray-400 ml-4">None</p>
                        )}
                      </div>
                      <div className="mt-2">
                        <span className="text-sm text-gray-500 dark:text-gray-400">Taxes</span>
                        {rate.taxes?.taxes?.length ? (
                          rate.taxes.taxes.map((tax, j) => (
                            <p key={j} className="text-sm text-gray-500 dark:text-gray-400 ml-4">
                              ₹{tax.amount || "0"} {tax.currency || "N/A"} ({tax.included ? "Included" : "Not Included"})
                            </p>
                          ))
                        ) : (
                          <p className="text-sm text-gray-500 dark:text-gray-400 ml-4">None</p>
                        )}
                      </div>
                      {rate.rateBreakDown?.rateSupplements?.length && (
                        <div className="mt-2">
                          <span className="text-sm text-gray-500 dark:text-gray-400">Supplements</span>
                          {rate.rateBreakDown.rateSupplements.map((sup, j) => (
                            <p key={j} className="text-sm text-gray-500 dark:text-gray-400 ml-4">
                              {sup.name || "N/A"}: ₹{sup.amount || "0"} ({sup.nights || "0"} nights, {sup.paxNumber || "0"} paxes)
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 dark:text-gray-400 text-sm">No rates</p>
                )}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-blue-600 dark:text-blue-400 mb-2">Other Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Status</span>
                    <p className="text-gray-800 dark:text-white">{selectedBooking.status || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Creation Date</span>
                    <p className="text-gray-800 dark:text-white">{new Date(selectedBooking.creationDate).toLocaleString() || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Remark</span>
                    <p className="text-gray-800 dark:text-white">{selectedBooking.remark || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Invoice Company</span>
                    <p className="text-gray-800 dark:text-white">
                      {selectedBooking.invoiceCompany?.company || "N/A"} ({selectedBooking.invoiceCompany?.code || "N/A"})
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Modification Policies</span>
                    <p className="text-gray-800 dark:text-white">
                      Cancellation: {selectedBooking.modificationPolicies?.cancellation ? "Allowed" : "Not Allowed"} | 
                      Modification: {selectedBooking.modificationPolicies?.modification ? "Allowed" : "Not Allowed"}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Update Count</span>
                    <p className="text-gray-800 dark:text-white">{selectedBooking.updateCount || "0"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">API Status</span>
                    <p className="text-gray-800 dark:text-white">{selectedBooking.apiStatus || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Amount</span>
                    <p className="text-gray-800 dark:text-white">
                      ₹{selectedBooking.amount || "0"} {selectedBooking.currency || "INR"}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Group</span>
                    <p className="text-gray-800 dark:text-white">
                      {selectedBooking.groupName || "None"} ({selectedBooking.groupId || "N/A"})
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

      {/* Group Management Modal */}
      {groupModalOpen && (
        <div className="fixed inset-0 backdrop-blur-md bg-opacity-60 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white dark:bg-boxdark rounded-2xl shadow-2xl max-w-lg w-full max-h-[calc(100vh-80px)] overflow-y-auto scrollbar-hidden mt-20"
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
              <h2 className="text-xl font-bold">{groupAction === "create" ? "Create Group" : "Edit Group"}</h2>
              <button onClick={() => setGroupModalOpen(false)} className="hover:text-gray-200">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleGroupAction} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Group Name</label>
                <input
                  type="text"
                  value={groupForm.group_name}
                  onChange={(e) => setGroupForm({ ...groupForm, group_name: e.target.value })}
                  className="mt-1 w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-boxdark text-gray-800 dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Bookings (minimum 5, selected: {groupForm.bookingIds.length})
                </label>
                <div className="relative mt-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                  <input
                    type="text"
                    placeholder="Search by reference or holder name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full border border-gray-300 dark:border-gray-600 rounded-md pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-boxdark text-gray-800 dark:text-white"
                  />
                </div>
                <div className="mt-2 max-h-64 overflow-y-auto scrollbar-hidden">
                  {filteredBookings.length ? (
                    filteredBookings.map((booking) => (
                      <div
                        key={booking.reference}
                        className="flex justify-between items-center px-4 py-2 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-boxdark-2"
                      >
                        <div>
                          <p className="text-sm text-gray-800 dark:text-white">
                            #{booking.reference} - {booking.holder?.name || "N/A"} {booking.holder?.surname || ""}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{booking.hotel?.name || "N/A"}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAddBooking(booking.reference)}
                          className={`px-3 py-1 rounded-md text-sm ${
                            groupForm.bookingIds.includes(booking.reference)
                              ? "bg-red-500 text-white hover:bg-red-600"
                              : "bg-blue-500 text-white hover:bg-blue-600"
                          }`}
                        >
                          {groupForm.bookingIds.includes(booking.reference) ? "Remove" : "Add"}
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">No available bookings</p>
                  )}
                </div>
              </div>
              <div className="flex justify-between">
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                >
                  {groupAction === "create" ? "Create" : "Update"}
                </button>
                {groupAction === "edit" && (
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const authToken = localStorage.getItem("authToken");
                        const agentInfo = JSON.parse(localStorage.getItem("agentInfo"));
                        const agentUniqueKey = agentInfo?.agentUniqueKey || agentInfo?.code;

                        if (!authToken || !agentUniqueKey) {
                          throw new Error("Authentication details missing");
                        }

                        await axios.post(
                          "http://localhost:3000/api/customer-groups",
                          { action: "delete", groupId: groupForm.group_id },
                          {
                            headers: {
                              Authorization: `Bearer ${authToken}`,
                              "x-agent-unique-key": agentUniqueKey,
                            },
                          }
                        );
                        await fetchGroups();
                        setGroupModalOpen(false);
                        setSelectedGroupId(null);
                        toast.success("Group deleted successfully!");
                      } catch (err) {
                        setError(err.response?.data?.message || "Failed to delete group.");
                        toast.error(err.response?.data?.message || "Failed to delete group.");
                        if (err.response?.status === 401) {
                          localStorage.removeItem("authToken");
                          localStorage.removeItem("agentInfo");
                          localStorage.removeItem("isAuthenticated");
                          navigate("/login", { replace: true });
                        }
                      }
                    }}
                    className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
                  >
                    Delete
                  </button>
                )}
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default GroupPage;