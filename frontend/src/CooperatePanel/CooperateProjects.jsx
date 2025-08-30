"use client"

import { useState, useEffect } from "react"
import { Plus, Edit, X, ImageIcon, Sparkles, Ticket, Plane, Book, Hotel } from "lucide-react"
import { useParams, useNavigate } from "react-router-dom"
import axios from "axios"
import { toast } from "react-hot-toast"
import { API_URL } from "../api/api"

// Configure axios to send cookies
axios.defaults.withCredentials = true

function CooperateProjects() {
  const { productionId } = useParams()
  const navigate = useNavigate()
  const [projects, setProjects] = useState([])
  const [productionName, setProductionName] = useState("")
  const [cooperateUniqueKey, setCooperateUniqueKey] = useState("")
  const [error, setError] = useState("")
  const [modalOpen, setModalOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    id: null,
    name: "",
    imageUrl: "",
    productionId,
    cooperateUniqueKey: "",
  })
  const [bookingModalOpen, setBookingModalOpen] = useState(false)

  useEffect(() => {
    const cooperate = JSON.parse(localStorage.getItem("cooperateInfo") || "{}")
    console.log("Cooperate from localStorage:", cooperate)
    const fetchedCooperateUniqueKey = cooperate.cooperateUniqueKey
    if (!fetchedCooperateUniqueKey) {
      setError("Please log in as a cooperate user to view projects")
      toast.error("Please log in as a cooperate user to view projects")
      navigate("/cooperate/login")
      return
    }
    setCooperateUniqueKey(fetchedCooperateUniqueKey)
    setFormData((prev) => ({ ...prev, cooperateUniqueKey: fetchedCooperateUniqueKey }))
  }, [navigate])

  useEffect(() => {
    if (!cooperateUniqueKey || !productionId) return
    // console.log(production)
    // const productionId = production.id;
    const fetchProjects = async () => {
      try {
        const url = `${API_URL}/cooperate/projects?productionId=${productionId}&cooperateUniqueKey=${cooperateUniqueKey}`
        console.log(`Fetching projects for production ID: ${productionId}, cooperateUniqueKey: ${cooperateUniqueKey}`)
        console.log(`Sending request to: ${url}`)
        const config = {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}`,
          },
        }
        console.log("Axios request config:", config)
        const response = await axios.get(url, config)
        console.log("Projects response:", response.data)
        setProjects(response.data.Projects || [])
        setProductionName(response.data.productionName || "Unknown Production")
        if (!response.data.Projects || response.data.Projects.length === 0) {
          setError("No projects found for this production")
        }
      } catch (err) {
        console.error("Error fetching projects:", err.message, err.response?.data)
        const errorMsg = err.response?.data?.error || "Failed to load projects"
        setError(errorMsg)
        toast.error(errorMsg)
        if (err.response?.status === 403 || err.response?.status === 404) {
          navigate("/cooperate/productions")
        }
      }
    }
    fetchProjects()
  }, [productionId, cooperateUniqueKey, navigate])

  const isValidImageUrl = (url) => {
    if (!url) return true
    const imageExtensions = [".jpg", ".jpeg", ".png", ".gif", ".webp"]
    return imageExtensions.some((ext) => url.toLowerCase().endsWith(ext))
  }

  const openAddModal = () => {
    setFormData({ id: null, name: "", imageUrl: "", productionId, cooperateUniqueKey })
    setIsEditing(false)
    setModalOpen(true)
  }

  const openEditModal = (project) => {
    setFormData({
      id: project.id,
      name: project.name,
      imageUrl: project.imageUrl || "",
      productionId: project.productionId,
      cooperateUniqueKey,
    })
    setIsEditing(true)
    setModalOpen(true)
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.name) {
      setError("Project name is required")
      toast.error("Project name is required")
      return
    }
    if (formData.imageUrl && !isValidImageUrl(formData.imageUrl)) {
      setError("Image URL must end with .jpg, .jpeg, .png, .gif, or .webp")
      toast.error("Invalid image URL format")
      return
    }
    if (!formData.cooperateUniqueKey) {
      setError("Cooperate Unique Key is required")
      toast.error("Cooperate Unique Key is required")
      navigate("/cooperate/login")
      return
    }

    try {
      console.log("Submitting project payload:", formData)
      if (isEditing) {
        const response = await axios.put(`${API_URL}/cooperate/projects/${formData.id}`, formData)
        setProjects((prev) => prev.map((p) => (p.id === formData.id ? { ...p, ...response.data.project } : p)))
        toast.success("Project updated successfully!")
      } else {
        const response = await axios.post(`${API_URL}/cooperate/createProjects`, formData)
        setProjects((prev) => [...prev, response.data.project])
        toast.success("Project created successfully!")
      }
      setModalOpen(false)
      setError("")
    } catch (err) {
      const errorMsg = err.response?.data?.error || "Failed to save project"
      setError(errorMsg)
      toast.error(errorMsg)
      console.error("Error saving project:", err.message, err.response?.data)
      if (err.response?.status === 403 || err.response?.status === 404) {
        navigate("/cooperate/productions")
      }
    }
  }

  const handleDeleteProject = async (projectId) => {
    if (window.confirm("Are you sure you want to delete this project?")) {
      try {
        await axios.delete(`${API_URL}/cooperate/projects/${projectId}`, {
          data: { cooperateUniqueKey },
        })
        setProjects((prev) => prev.filter((p) => p.id !== projectId))
        toast.success("Project deleted successfully!")
      } catch (err) {
        const errorMsg = err.response?.data?.error || "Failed to delete project"
        toast.error(errorMsg)
        console.error("Error deleting project:", err.message, err.response?.data)
      }
    }
  }

  const handleBookingProject = (project) => {
    setFormData({
      id: project.id,
      name: project.name,
      imageUrl: project.imageUrl || "",
      productionId: project.productionId,
      cooperateUniqueKey,
    })
    setBookingModalOpen(true)
  }

  // const handleServiceNavigation = (servicePath) => {
  //   setBookingModalOpen(false)
  //   navigate(servicePath)
  // }
  
  const handleServiceNavigation = (servicePath, project) => {
    // get cooperate info from localStorage
    const cooperateInfo = JSON.parse(localStorage.getItem("cooperateInfo") || "{}")
    const productionInfo = JSON.parse(sessionStorage.getItem("productionInfo") || "{}")
    // prepare payload
    const payload = {
      cooperateInfo,
      project,
      productionInfo
    }
    // save to sessionStorage so new tab can read it
    sessionStorage.setItem("bookingContext", JSON.stringify(payload))
    // open in new tab
    window.open(servicePath, "_blank")
  }

  return (
    <div className="min-h-screen">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-6 mb-8 p-6 bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl border border-indigo-100">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">
            Projects for {productionName}
          </h1>
          <p className="text-slate-600 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            Manage projects for this production (ID: {cooperateUniqueKey})
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-2xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
        >
          <Plus className="w-5 h-5" />
          <span className="font-semibold">Add Project</span>
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl shadow-md animate-pulse">
          <div className="flex items-center gap-2">
            <X className="w-5 h-5" />
            {error}
          </div>
        </div>
      )}

      {/* Projects Grid */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-lg flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          Projects Portfolio
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {projects.length === 0 ? (
            <div className="col-span-full text-center py-16">
              <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-12 h-12 text-indigo-400" />
              </div>
              <p className="text-slate-500 text-lg">No projects assigned yet</p>
              <p className="text-slate-400 text-sm mt-2">Create your first project to get started</p>
            </div>
          ) : (
            projects.map((project) => (
              <div
                key={project.id}
                className="group bg-white/80 backdrop-blur-xl rounded-xl shadow-md border border-indigo-100 hover:shadow-lg transform hover:-translate-y-1 transition-all duration-500 overflow-hidden"
              >
                {/* Project Image */}
                {project.imageUrl && (
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={project.imageUrl || "/placeholder.svg"}
                      alt={project.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      onError={(e) => {
                        console.error(`Failed to load image: ${project.imageUrl}`)
                        e.target.src = "https://via.placeholder.com/400x200?text=No+Image"
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                  </div>
                )}

                {/* Project Content */}
                <div className="p-8">
                  <h3 className="text-xl font-bold text-slate-800 mb-4 group-hover:text-indigo-700 transition-colors duration-300">
                    {project.name}
                  </h3>

                  {!project.imageUrl && (
                    <div className="w-full h-32 bg-gradient-to-br from-indigo-100 to-indigo-200 rounded-2xl flex items-center justify-center mb-6">
                      <ImageIcon className="w-12 h-12 text-indigo-400" />
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={() => openEditModal(project)}
                      className="flex items-center gap-2 px-4 py-3 bg-indigo-50 text-indigo-700 rounded-xl hover:bg-indigo-100 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105 flex-1"
                    >
                      <Edit className="w-4 h-4" />
                      <span className="font-medium">Edit</span>
                    </button>
                    <button
                      onClick={() => handleBookingProject(project)}
                      className="flex items-center gap-2 px-4 py-3 bg-purple-50 text-purple-700 rounded-xl hover:bg-purple-100 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105 flex-1"
                    >
                      <Ticket className="w-4 h-4" />
                      <span className="font-medium">Booking</span>
                    </button>
                    {/* <button
                      onClick={() => handleDeleteProject(project.id)}
                      className="flex items-center gap-2 px-4 py-3 bg-red-50 text-red-700 rounded-xl hover:bg-red-100 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105 flex-1"
                    >
                      <X className="w-4 h-4" />
                      <span className="font-medium">Delete</span>
                    </button> */}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal for Add/Edit Project */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-8 w-full max-w-md shadow-2xl border border-indigo-100 transform animate-in zoom-in duration-300">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">
                {isEditing ? "Edit Project" : "Create New Project"}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors duration-200"
              >
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">Project Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full rounded-2xl border border-indigo-200 bg-white/80 text-slate-800 shadow-md focus:border-indigo-500 focus:ring-4 focus:ring-indigo-200 outline-none py-4 px-5 transition-all duration-300"
                  placeholder="Enter project name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">Image URL (Optional)</label>
                <input
                  type="text"
                  name="imageUrl"
                  value={formData.imageUrl}
                  onChange={handleInputChange}
                  className="w-full rounded-2xl border border-indigo-200 bg-white/80 text-slate-800 shadow-md focus:border-indigo-500 focus:ring-4 focus:ring-indigo-200 outline-none py-4 px-5 transition-all duration-300"
                  placeholder="Enter image URL"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 px-6 py-4 bg-slate-100 text-slate-700 rounded-2xl hover:bg-slate-200 transition-all duration-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-2xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold"
                >
                  <Plus className="w-4 h-4" />
                  {isEditing ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Booking Modal */}
      {bookingModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-8 w-full max-w-md shadow-2xl border border-indigo-100 transform animate-in zoom-in duration-300">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">
                Select Booking Service
              </h2>
              <button
                onClick={() => setBookingModalOpen(false)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors duration-200"
              >
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>

           <div className="space-y-4">
              <button
                onClick={() => handleServiceNavigation("/services/flights", formData)}
                className="w-full flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 text-indigo-700 rounded-xl hover:bg-indigo-100 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105"
              >
                <Plane className="w-5 h-5 text-indigo-600" />
                <span className="font-semibold">Flights</span>
              </button>

              <button
                onClick={() => handleServiceNavigation("/agents/visa", formData)}
                className="w-full flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 text-indigo-700 rounded-xl hover:bg-indigo-100 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105"
              >
                <Book className="w-5 h-5 text-indigo-600" />
                <span className="font-semibold">Visa</span>
              </button>

              <button
                onClick={() => handleServiceNavigation("/agents/hotels/home", formData)}
                className="w-full flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 text-indigo-700 rounded-xl hover:bg-indigo-100 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105"
              >
                <Hotel className="w-5 h-5 text-indigo-600" />
                <span className="font-semibold">Hotel</span>
              </button>
            </div>
            <button
              onClick={() => setBookingModalOpen(false)}
              className="w-full mt-6 px-6 py-4 bg-slate-100 text-slate-700 rounded-2xl hover:bg-slate-200 transition-all duration-300 font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default CooperateProjects



// "use client"

// import { useState, useEffect } from "react"
// import { Plus, Edit, X, ImageIcon, Sparkles, Ticket } from "lucide-react"
// import { useParams, useNavigate } from "react-router-dom"
// import axios from "axios"
// import { toast } from "react-hot-toast"
// import { API_URL } from "../api/api"

// // Configure axios to send cookies
// axios.defaults.withCredentials = true

// function CooperateProjects() {
//   const { productionId } = useParams()
//   const navigate = useNavigate()
//   const [projects, setProjects] = useState([])
//   const [productionName, setProductionName] = useState("")
//   const [cooperateUniqueKey, setCooperateUniqueKey] = useState("")
//   const [error, setError] = useState("")
//   const [modalOpen, setModalOpen] = useState(false)
//   const [isEditing, setIsEditing] = useState(false)
//   const [formData, setFormData] = useState({
//     id: null,
//     name: "",
//     imageUrl: "",
//     productionId,
//     cooperateUniqueKey: "",
//   })
//   const [bookingModalOpen, setBookingModalOpen] = useState(false)


//   useEffect(() => {
//     const cooperate = JSON.parse(localStorage.getItem("cooperateInfo") || "{}")
//     console.log("Cooperate from localStorage:", cooperate)
//     const fetchedCooperateUniqueKey = cooperate.cooperateUniqueKey
//     if (!fetchedCooperateUniqueKey) {
//       setError("Please log in as a cooperate user to view projects")
//       toast.error("Please log in as a cooperate user to view projects")
//       navigate("/cooperate/login")
//       return
//     }
//     setCooperateUniqueKey(fetchedCooperateUniqueKey)
//     setFormData((prev) => ({ ...prev, cooperateUniqueKey: fetchedCooperateUniqueKey }))
//   }, [navigate])

//   useEffect(() => {
//     if (!cooperateUniqueKey || !productionId) return

//     const fetchProjects = async () => {
//       try {
//         const url = `${API_URL}/cooperate/projects?productionId=${productionId}&cooperateUniqueKey=${cooperateUniqueKey}`
//         console.log(`Fetching projects for production ID: ${productionId}, cooperateUniqueKey: ${cooperateUniqueKey}`)
//         console.log(`Sending request to: ${url}`)
//         const config = {
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}`,
//           },
//         }
//         console.log("Axios request config:", config)
//         const response = await axios.get(url, config)
//         console.log("Projects response:", response.data)
//         setProjects(response.data.Projects || [])
//         setProductionName(response.data.productionName || "Unknown Production")
//         if (!response.data.Projects || response.data.Projects.length === 0) {
//           setError("No projects found for this production")
//         }
//       } catch (err) {
//         console.error("Error fetching projects:", err.message, err.response?.data)
//         const errorMsg = err.response?.data?.error || "Failed to load projects"
//         setError(errorMsg)
//         toast.error(errorMsg)
//         if (err.response?.status === 403 || err.response?.status === 404) {
//           navigate("/cooperate/productions")
//         }
//       }
//     }
//     fetchProjects()
//   }, [productionId, cooperateUniqueKey, navigate])

//   const isValidImageUrl = (url) => {
//     if (!url) return true
//     const imageExtensions = [".jpg", ".jpeg", ".png", ".gif", ".webp"]
//     return imageExtensions.some((ext) => url.toLowerCase().endsWith(ext))
//   }

//   const openAddModal = () => {
//     setFormData({ id: null, name: "", imageUrl: "", productionId, cooperateUniqueKey })
//     setIsEditing(false)
//     setModalOpen(true)
//   }

//   const openEditModal = (project) => {
//     setFormData({
//       id: project.id,
//       name: project.name,
//       imageUrl: project.imageUrl || "",
//       productionId: project.productionId,
//       cooperateUniqueKey,
//     })
//     setIsEditing(true)
//     setModalOpen(true)
//   }

//   const handleInputChange = (e) => {
//     const { name, value } = e.target
//     setFormData((prev) => ({ ...prev, [name]: value }))
//   }

//   const handleSubmit = async (e) => {
//     e.preventDefault()
//     if (!formData.name) {
//       setError("Project name is required")
//       toast.error("Project name is required")
//       return
//     }
//     if (formData.imageUrl && !isValidImageUrl(formData.imageUrl)) {
//       setError("Image URL must end with .jpg, .jpeg, .png, .gif, or .webp")
//       toast.error("Invalid image URL format")
//       return
//     }
//     if (!formData.cooperateUniqueKey) {
//       setError("Cooperate Unique Key is required")
//       toast.error("Cooperate Unique Key is required")
//       navigate("/cooperate/login")
//       return
//     }

//     try {
//       console.log("Submitting project payload:", formData)
//       if (isEditing) {
//         const response = await axios.put(`${API_URL}/cooperate/projects/${formData.id}`, formData)
//         setProjects((prev) => prev.map((p) => (p.id === formData.id ? { ...p, ...response.data.project } : p)))
//         toast.success("Project updated successfully!")
//       } else {
//         const response = await axios.post(`${API_URL}/cooperate/createProjects`, formData)
//         setProjects((prev) => [...prev, response.data.project])
//         toast.success("Project created successfully!")
//       }
//       setModalOpen(false)
//       setError("")
//     } catch (err) {
//       const errorMsg = err.response?.data?.error || "Failed to save project"
//       setError(errorMsg)
//       toast.error(errorMsg)
//       console.error("Error saving project:", err.message, err.response?.data)
//       if (err.response?.status === 403 || err.response?.status === 404) {
//         navigate("/cooperate/productions")
//       }
//     }
//   }

//   const handleDeleteProject = async (projectId) => {
//     if (window.confirm("Are you sure you want to delete this project?")) {
//       try {
//         await axios.delete(`${API_URL}/cooperate/projects/${projectId}`, {
//           data: { cooperateUniqueKey },
//         })
//         setProjects((prev) => prev.filter((p) => p.id !== projectId))
//         toast.success("Project deleted successfully!")
//       } catch (err) {
//         const errorMsg = err.response?.data?.error || "Failed to delete project"
//         toast.error(errorMsg)
//         console.error("Error deleting project:", err.message, err.response?.data)
//       }
//     }
//   }

//   const handleBookingProject = async (projectId) => {
//     setBookingModalOpen(true);
//   }


//   return (
//     <div className="min-h-screen">
//       {/* Header Section */}
//       <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-6 mb-8 p-6 bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl border border-indigo-100">
//         <div className="space-y-2">
//           <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">
//             Projects for {productionName}
//           </h1>
//           <p className="text-slate-600 flex items-center gap-2">
//             <Sparkles className="w-4 h-4 text-indigo-500" />
//             Manage projects for this production (ID: {cooperateUniqueKey})
//           </p>
//         </div>
//         <button
//           onClick={openAddModal}
//           className="flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-2xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
//         >
//           <Plus className="w-5 h-5" />
//           <span className="font-semibold">Add Project</span>
//         </button>
//       </div>

//       {/* Error Message */}
//       {error && (
//         <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl shadow-md animate-pulse">
//           <div className="flex items-center gap-2">
//             <X className="w-5 h-5" />
//             {error}
//           </div>
//         </div>
//       )}

//       {/* Projects Grid */}
//       <div className="space-y-6">
//         <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
//           <div className="w-8 h-8 bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-lg flex items-center justify-center mx-auto mb-4">
//             <Sparkles className="w-4 h-4 text-white" />
//           </div>
//           Projects Portfolio
//         </h2>

//         <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
//           {projects.length === 0 ? (
//             <div className="col-span-full text-center py-16">
//               <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
//                 <Sparkles className="w-12 h-12 text-indigo-400" />
//               </div>
//               <p className="text-slate-500 text-lg">No projects assigned yet</p>
//               <p className="text-slate-400 text-sm mt-2">Create your first project to get started</p>
//             </div>
//           ) : (
//             projects.map((project) => (
//               <div
//                 key={project.id}
//                 className="group bg-white/80 backdrop-blur-xl rounded-xl shadow-md border border-indigo-100 hover:shadow-lg transform hover:-translate-y-1 transition-all duration-500 overflow-hidden"
//               >
//                 {/* Project Image */}
//                 {project.imageUrl && (
//                   <div className="relative h-48 overflow-hidden">
//                     <img
//                       src={project.imageUrl || "/placeholder.svg"}
//                       alt={project.name}
//                       className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
//                       onError={(e) => {
//                         console.error(`Failed to load image: ${project.imageUrl}`)
//                         e.target.src = "https://via.placeholder.com/400x200?text=No+Image"
//                       }}
//                     />
//                     <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
//                   </div>
//                 )}

//                 {/* Project Content */}
//                 <div className="p-8">
//                   <h3 className="text-xl font-bold text-slate-800 mb-4 group-hover:text-indigo-700 transition-colors duration-300">
//                     {project.name}
//                   </h3>

//                   {!project.imageUrl && (
//                     <div className="w-full h-32 bg-gradient-to-br from-indigo-100 to-indigo-200 rounded-2xl flex items-center justify-center mb-6">
//                       <ImageIcon className="w-12 h-12 text-indigo-400" />
//                     </div>
//                   )}

//                   {/* Action Buttons */}
//                   <div className="flex gap-3 mt-6">
//                     <button
//                       onClick={() => openEditModal(project)}
//                       className="flex items-center gap-2 px-4 py-3 bg-indigo-50 text-indigo-700 rounded-xl hover:bg-indigo-100 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105 flex-1"
//                     >
//                       <Edit className="w-4 h-4" />
//                       <span className="font-medium">Edit</span>
//                     </button>
//                     <button
//                       onClick={() => handleBookingProject(project.id)}
//                       className="flex items-center gap-2 px-4 py-3 bg-purple-50 text-purple-700 rounded-xl hover:bg-purple-100 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105 flex-1"
//                     >
//                       <Ticket className="w-4 h-4" />
//                       <span className="font-medium">Booking</span>
//                     </button>

//                     <button
//                       onClick={() => handleDeleteProject(project.id)}
//                       className="flex items-center gap-2 px-4 py-3 bg-red-50 text-red-700 rounded-xl hover:bg-red-100 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105 flex-1"
//                     >
//                       <X className="w-4 h-4" />
//                       <span className="font-medium">Delete</span>
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             ))
//           )}
//         </div>
//       </div>

//       {/* Modal for Add/Edit Project */}
//       {modalOpen && (
//         <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
//           <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-8 w-full max-w-md shadow-2xl border border-indigo-100 transform animate-in zoom-in duration-300">
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">
//                 {isEditing ? "Edit Project" : "Create New Project"}
//               </h2>
//               <button
//                 onClick={() => setModalOpen(false)}
//                 className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors duration-200"
//               >
//                 <X className="w-5 h-5 text-slate-600" />
//               </button>
//             </div>

//             <form onSubmit={handleSubmit} className="space-y-6">
//               <div>
//                 <label className="block text-sm font-semibold text-slate-700 mb-3">Project Name</label>
//                 <input
//                   type="text"
//                   name="name"
//                   value={formData.name}
//                   onChange={handleInputChange}
//                   className="w-full rounded-2xl border border-indigo-200 bg-white/80 text-slate-800 shadow-md focus:border-indigo-500 focus:ring-4 focus:ring-indigo-200 outline-none py-4 px-5 transition-all duration-300"
//                   placeholder="Enter project name"
//                   required
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-semibold text-slate-700 mb-3">Image URL (Optional)</label>
//                 <input
//                   type="text"
//                   name="imageUrl"
//                   value={formData.imageUrl}
//                   onChange={handleInputChange}
//                   className="w-full rounded-2xl border border-indigo-200 bg-white/80 text-slate-800 shadow-md focus:border-indigo-500 focus:ring-4 focus:ring-indigo-200 outline-none py-4 px-5 transition-all duration-300"
//                   placeholder="Enter image URL"
//                 />
//               </div>

//               <div className="flex gap-4 pt-4">
//                 <button
//                   type="button"
//                   onClick={() => setModalOpen(false)}
//                   className="flex-1 px-6 py-4 bg-slate-100 text-slate-700 rounded-2xl hover:bg-slate-200 transition-all duration-300 font-semibold"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-2xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold"
//                 >
//                   <Plus className="w-4 h-4" />
//                   {isEditing ? "Update" : "Create"}
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </div>
//   )
// }

// export default CooperateProjects
