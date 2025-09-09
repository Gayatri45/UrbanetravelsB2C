"use client"

import { useState, useEffect, useRef } from "react"
import { Plane, Hotel, FileText, Users, Menu, X, ArrowRight, Globe, Headphones, Play, Mail, MapPin, 
  PhoneCallIcon, Volume2, VolumeX, Heart, Instagram, Facebook, Twitter, Youtube, Linkedin, ChevronRight, Star, Award, Clock } from "lucide-react"
import { useNavigate } from "react-router-dom"
import logo from "../../assets/logo.png"
import landingPageVideo from "../../assets/landingPageVideo.mp4"

// Import new sections
import LuckyDrawSection from "./LuckyDrawSection"
import FareGuaranteeSection from "./FareGuaranteeSection"
import PopularDestinationsSection from "./PopularDestinationsSection"

// Spinner Component
const Spinner = () => (
  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
)

// Special Offers Component
function SpecialOffers() {
  const offers = [
    {
      id: 1,
      title: "Rs 100 OFF Your First Hotel Booking",
      description: "New users get Rs 100 off their first hotel booking. Use code FIRSTSTAY at checkout.",
      isFeatured: true,
      bgImage:
        "linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)), url('https://images.unsplash.com/photo-1618773928121-c32242e63f39?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')",
    },
    {
      id: 2,
      title: "20% OFF Weekend Getaways",
      description: "Book your weekend escape and save 20% on selected properties.",
      bgImage:
        "linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)), url('https://images.unsplash.com/photo-1468413253725-0d5181091126?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')",
    },
    {
      id: 3,
      title: "Free Airport Transfer",
      description: "Book 3+ nights and get complimentary airport pickup and drop.",
      bgImage:
        "linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)), url('https://images.unsplash.com/photo-1495320520040-44186a20c601?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')",
    },
    {
      id: 4,
      title: "Family Package Discount",
      description: "15% off on family rooms and complimentary breakfast for kids under 12.",
      isWide: true,
      bgImage:
        "linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)), url('https://images.unsplash.com/photo-1540541338287-41700207dee6?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80')",
    },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
      <div className="text-center mb-12 md:mb-16">
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-800 mb-4">
          Exclusive <span className="text-orange-500">Offers</span>
        </h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Discover our handpicked luxury deals for an unforgettable travel experience
        </p>
        <div className="w-24 h-1 bg-orange-500 mx-auto mt-6"></div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 p-2 md:p-4">
        {offers.map((offer) => (
          <div
            key={offer.id}
            className={`
              rounded-xl overflow-hidden shadow-2xl transition-all duration-500 hover:shadow-2xl hover:-translate-y-2
              ${offer.isFeatured ? "sm:col-span-2 lg:row-span-2 h-full" : ""}
              ${offer.isWide ? "sm:col-span-2" : ""}
              relative group border border-orange-100
            `}
            style={{
              backgroundImage: offer.bgImage,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 group-hover:from-orange-900/60 group-hover:to-blue-900/30 transition-all duration-500"></div>
            <div className="relative p-6 md:p-8 h-full flex flex-col justify-between text-white">
              <div>
                <h3
                  className={`font-bold mb-3 md:mb-4 ${offer.isFeatured ? "text-2xl md:text-3xl mt-6 md:mt-10" : "text-xl md:text-2xl"} leading-tight text-white drop-shadow-md`}
                >
                  {offer.title}
                </h3>
                <p
                  className={`${offer.isFeatured ? "text-base sm:text-lg" : "text-sm sm:text-base"} opacity-90 text-white drop-shadow-md`}
                >
                  {offer.description}
                </p>
              </div>
              <div className="mt-6">
                <button className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold py-2.5 px-6 sm:px-8 rounded-lg transition-all duration-300 transform group-hover:scale-105 shadow-lg hover:shadow-xl flex items-center cursor-pointer text-sm sm:text-base">
                  {offer.isFeatured ? "Claim Now" : "View Details"}
                  <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                </button>
              </div>
            </div>

            {offer.isFeatured && (
              <div className="absolute top-4 right-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white text-xs sm:text-sm font-bold px-3 sm:px-4 py-1.5 rounded-full shadow-md flex items-center">
                <Star className="w-3.5 h-3.5 mr-1 text-yellow-200" fill="currentColor" />
                Featured
              </div>
            )}

            {offer.isWide && (
              <div className="absolute bottom-4 right-4 bg-blue-600/90 text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center">
                <Clock className="w-3.5 h-3.5 mr-1" />
                Limited Time
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function AgentPanel() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  })
  const [toast, setToast] = useState({ show: false, message: "", type: "success" })
  const [isLoading, setIsLoading] = useState(false) // Added loading state
  const navigate = useNavigate()
  const [videoModalOpen, setVideoModalOpen] = useState(false)
  const [currentVideo, setCurrentVideo] = useState("")
  const [isMuted, setIsMuted] = useState(false)
  const videoRef = useRef(null)
  const ctaVideoRef = useRef(null)

  const [registerModalOpen, setRegisterModalOpen] = useState(false)
  const [registerData, setRegisterData] = useState({
    orgName: "",
    orgAddress: "",
    gst: "",
    yearOfIncorporation: "",
    description: "",
    contactPersonName: "",
    email: "",
    phoneNo: "",
  })

  const videos = {
    demo: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    howItWorks: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    agentTraining: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
  }

  const agentStats = [
    { label: "Bookings", value: "1,240", change: "+12%" },
    { label: "Revenue", value: "$86,400", change: "+8%" },
    { label: "Clients", value: "320", change: "+15%" },
    { label: "Satisfaction", value: "96%", change: "+2%" },
  ]

  const popularServices = [
    {
      name: "Flight Bookings",
      icon: <Plane className="h-6 w-6 sm:h-8 sm:w-8 text-orange-500" />,
      description: "Access to global inventory with special agent rates and commission structures",
      image: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=2074&auto=format&fit=crop",
    },
    {
      name: "Hotel Reservations",
      icon: <Hotel className="h-6 w-6 sm:h-8 sm:w-8 text-orange-500" />,
      description: "Exclusive hotel partnerships with competitive rates and room allocation",
      image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=2070&auto=format&fit=crop",
    },
    {
      name: "Visa Processing",
      icon: <FileText className="h-6 w-6 sm:h-8 sm:w-8 text-orange-500" />,
      description: "Streamlined visa application process with higher approval rates",
      image: "https://images.unsplash.com/photo-1551269901-5c5e14c25df7?q=80&w=2069&auto=format&fit=crop",
    },
    {
      name: "Group Packages",
      icon: <Users className="h-6 w-6 sm:h-8 sm:w-8 text-orange-500" />,
      description: "Custom group travel solutions with dedicated support",
      image: "https://images.unsplash.com/photo-1539635278303-d4002c07eae3?q=80&w=2070&auto=format&fit=crop",
    },
  ]

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    if (ctaVideoRef.current) {
      ctaVideoRef.current.play()
    }
  }, [])

  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => {
        setToast({ show: false, message: "", type: "success" })
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [toast.show])

  const openVideoModal = (videoKey) => {
    setCurrentVideo(videos[videoKey])
    setVideoModalOpen(true)
    document.body.style.overflow = "hidden"
  }

  const closeVideoModal = () => {
    setVideoModalOpen(false)
    setCurrentVideo("")
    document.body.style.overflow = "auto"
    if (videoRef.current) {
      videoRef.current.pause()
    }
  }

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted
      setIsMuted(!isMuted)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleRegisterInputChange = (e) => {
    const { name, value } = e.target
    setRegisterData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch("http://192.168.1.31:3000/api/agents/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      })
        console.log(response)

      const result = await response.json()

      if (response.ok && result.agent) {
        localStorage.setItem("userRole", "agent")
        localStorage.setItem("agentInfo", JSON.stringify(result.agent))

        setToast({
          show: true,
          message: "Login successful! Redirecting to dashboard...",
          type: "success",
        })

        setTimeout(() => {
          navigate("/dashboard")
        }, 1500)
      } else {
        setToast({
          show: true,
          message: result.error || "Invalid email or password.",
          type: "error",
        })
        if (result.redirect) {
          navigate(result.redirect.replace("http://192.168.1.31:5445", ""))
        }
      }
    } catch (err) {
      setToast({
        show: true,
        message: "Something went wrong! Please try again.",
        type: "error",
      })
    } finally {
      setIsLoading(false)
      setModalOpen(false)
    }
  }

  const handleRegisterSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      const response = await fetch("http://192.168.1.31:3000/api/agents/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(registerData),
      })
      const result = await response.json()
      if (response.ok) {
        setToast({
          show: true,
          message: "Registration successful! Please check your email for confirmation.",
          type: "success",
        })
        setRegisterModalOpen(false)
        setRegisterData({
          orgName: "",
          orgAddress: "",
          gst: "",
          yearOfIncorporation: "",
          description: "",
          contactPersonName: "",
          email: "",
          phoneNo: "",
        })
      } else {
        setToast({
          show: true,
          message: `Registration failed: ${result.message}`,
          type: "error",
        })
        if (result.redirect) {
          navigate(result.redirect.replace("http://192.168.1.31:5445", ""))
        }
      }
    } catch (err) {
      setToast({
        show: true,
        message: "Something went wrong! Please try again.",
        type: "error",
      })
    } finally {
      setIsLoading(false)
    }
  }
  
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-white">
      {/* Toast Notification */}
      {toast.show && (
        <div className={`fixed top-4 right-4 z-[60] p-4 rounded-lg shadow-lg max-w-sm transition-all duration-300 transform ${toast.type === "success" ? "bg-green-500" : "bg-red-500"} text-white`}>
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">{toast.message}</p>
            <button
              onClick={() => setToast({ show: false, message: "", type: "success" })}
              className="ml-4 text-white hover:text-gray-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 py-4 sm:py-5 px-4 sm:px-8 transition-all duration-500 ease-in-out ${
          scrolled ? "bg-white shadow-lg" : "bg-gradient-to-b from-black/50 to-transparent"
        }`}
      >
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center">
            <div className="flex flex-col items-center">
              <img
                src={logo || "/placeholder.svg"}
                className="h-12 sm:h-14 text-orange-500 cursor-pointer"
                alt="Urbane Travels Logo"
              />
              <span
                className={`${
                  mobileMenuOpen ? "text-gray-800" : scrolled ? "text-gray-800" : "text-white"
                } ml-2 text-xs sm:text-sm font-bold tracking-wider`}
              >
                <span className="text-orange-500">A TOUCH OF EXOTIC</span>
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-8">
            <a
              href="#"
              className={`${
                scrolled ? "text-gray-800 hover:text-orange-600" : "text-white hover:text-orange-300"
              } text-base font-medium transition-all duration-300`}
            >
              Dashboard
            </a>
            <a
              href="#"
              className={`${
                scrolled ? "text-gray-800 hover:text-orange-600" : "text-white hover:text-orange-300"
              } text-base font-medium transition-all duration-300`}
            >
              Services
            </a>
            <a
              href="#"
              className={`${
                scrolled ? "text-gray-800 hover:text-orange-600" : "text-white hover:text-orange-300"
              } text-base font-medium transition-all duration-300`}
            >
              Commission
            </a>
            <a
              href="#"
              className={`${
                scrolled ? "text-gray-800 hover:text-orange-600" : "text-white hover:text-orange-300"
              } text-base font-medium transition-all duration-300`}
            >
              Support
            </a>
            <button
              onClick={() => setModalOpen(true)}
              className="text-white bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 px-7 py-3 rounded-full font-medium shadow-lg hover:shadow-orange-500/30 transition-all duration-300 transform hover:scale-[1.02]"
            >
              Agent Login
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center lg:hidden">
            <button
              onClick={() => setModalOpen(true)}
              className={`${
                scrolled ? "text-orange-600 border-orange-600" : "text-white border-white"
              } border mr-4 px-3 py-1.5 text-sm rounded-full font-medium transition-all duration-300`}
            >
              Login
            </button>
            <button
              className={`${
                scrolled ? "text-gray-800" : "text-white"
              } focus:outline-none transition-colors duration-300`}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <div
        className={`${
          mobileMenuOpen ? "translate-x-0" : "translate-x-full"
        } h-screen w-full lg:hidden fixed top-0 right-0 z-40 bg-white overflow-hidden transition-all duration-300 pt-24`}
      >
        <div className="flex flex-col py-2 px-4">
          <a
            href="#"
            className="text-gray-800 hover:text-orange-600 text-lg font-medium py-4 px-4 border-b border-gray-100 transition-all duration-300"
          >
            Dashboard
          </a>
          <a
            href="#"
            className="text-gray-800 hover:text-orange-600 text-lg font-medium py-4 px-4 border-b border-gray-100 transition-all duration-300"
          >
            Services
          </a>
          <a
            href="#"
            className="text-gray-800 hover:text-orange-600 text-lg font-medium py-4 px-4 border-b border-gray-100 transition-all duration-300"
          >
            Commission
          </a>
          <a
            href="#"
            className="text-gray-800 hover:text-orange-600 text-lg font-medium py-4 px-4 transition-all duration-300"
          >
            Support
          </a>
        </div>
      </div>

      {/* Hero Section with Background Image */}
      <div className="relative h-screen">
        <div
          className="absolute inset-0 bg-gray-900"
          style={{
            backgroundImage:
              'url("https://images.unsplash.com/photo-1530521954074-e64f6810b32d?q=80&w=2070&auto=format&fit=crop")',
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-black/70"></div>
          <div className="absolute inset-0 bg-orange-900/10 mix-blend-overlay"></div>
        </div>

        <div className="relative z-10 container mx-auto px-4 sm:px-6 md:px-12 flex flex-col h-full justify-center pt-16">
          <div className="max-w-4xl">
            <div className="inline-block bg-orange-500 text-white px-4 py-1 rounded-full text-sm font-medium mb-6 shadow-lg">
              Premium Travel Partner
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight tracking-tight">
              Elevate Your Travel Agency Business
            </h1>
            <p className="mt-6 text-base sm:text-lg lg:text-xl text-gray-200 font-normal leading-relaxed max-w-3xl">
              Access premium travel products, competitive commissions, and powerful booking tools designed exclusively
              for travel professionals.
            </p>
            <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => setRegisterModalOpen(true)}
                className="bg-orange-500 hover:bg-orange-600 text-white px-8 sm:px-10 py-3 sm:py-4 rounded-full font-medium shadow-xl hover:shadow-orange-500/30 transition-all duration-300 transform hover:scale-[1.02]"
              >
                Become a Partner
              </button>
              <button
                onClick={() => openVideoModal("howItWorks")}
                className="bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 border border-white/30 px-8 sm:px-10 py-3 sm:py-4 rounded-full font-medium shadow-xl transition-all duration-300 flex items-center justify-center"
              >
                <Play className="w-5 h-5 sm:w-6 sm:h-6 mr-2" />
                Watch Demo
              </button>
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10 animate-bounce">
          <div className="w-8 h-12 rounded-full border-2 border-white/50 flex items-start justify-center p-1">
            <div className="w-1.5 h-3 bg-white rounded-full animate-pulse"></div>
          </div>
        </div>
      </div>

      {/* Special Offers Section */}
      <SpecialOffers />

      {/* Popular Destinations Section */}
      <PopularDestinationsSection />

      {/* Fare Guarantee Section */}
      <FareGuaranteeSection />

      {/* Lucky Draw Section */}
      <LuckyDrawSection />

      {/* Services Section */}
      <section className="py-16 sm:py-20 bg-gradient-to-b from-white to-orange-50">
        <div className="container mx-auto px-4 sm:px-6 md:px-12">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-800">Our Premium Services</h2>
            <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
              Exclusive travel products and services designed for travel agents and professionals
            </p>
            <div className="w-24 h-1 bg-orange-500 mx-auto mt-6"></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-10">
            {popularServices.map((service, index) => (
              <div
                key={index}
                className="bg-white rounded-xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 flex flex-col sm:flex-row group"
              >
                <div className="sm:w-2/5 h-56 sm:h-auto relative overflow-hidden">
                  <img
                    src={service.image || "/placeholder.svg"}
                    alt={service.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                  <div className="absolute bottom-4 left-4 sm:hidden">
                    <h3 className="text-xl font-bold text-white">{service.name}</h3>
                  </div>
                </div>
                <div className="sm:w-3/5 p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center mb-4 hidden sm:flex">
                      <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center mr-4">
                        {service.icon}
                      </div>
                      <h3 className="text-xl sm:text-2xl font-bold text-gray-800">{service.name}</h3>
                    </div>
                    <p className="text-base text-gray-600 mb-6 leading-relaxed">{service.description}</p>
                  </div>
                  <a
                    href="#"
                    className="text-orange-600 hover:text-orange-700 font-medium flex items-center self-start text-base group"
                  >
                    Explore Service
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6 md:px-12">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-800">Why Partner With Us</h2>
            <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
              Join thousands of successful travel agents who trust our platform
            </p>
            <div className="w-24 h-1 bg-orange-500 mx-auto mt-6"></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 sm:gap-10">
            <div className="bg-white p-8 sm:p-10 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-orange-100 group">
              <div className="w-16 h-16 bg-orange-500 rounded-2xl flex items-center justify-center mb-6 sm:mb-8 transform group-hover:rotate-6 transition-transform duration-300">
                <Award className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4">Higher Commissions</h3>
              <p className="text-base text-gray-600 leading-relaxed">
                Earn up to 15% commission on flights, hotels, and packages with our competitive commission structure and
                incentive programs.
              </p>
            </div>

            <div className="bg-white p-8 sm:p-10 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-orange-100 group">
              <div className="w-16 h-16 bg-blue-500 rounded-2xl flex items-center justify-center mb-6 sm:mb-8 transform group-hover:rotate-6 transition-transform duration-300">
                <Globe className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4">Global Inventory</h3>
              <p className="text-base text-gray-600 leading-relaxed">
                Access our extensive network of airlines, hotels, and service providers worldwide with special
                negotiated rates.
              </p>
            </div>

            <div className="bg-white p-8 sm:p-10 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-orange-100 group">
              <div className="w-16 h-16 bg-orange-500 rounded-2xl flex items-center justify-center mb-6 sm:mb-8 transform group-hover:rotate-6 transition-transform duration-300">
                <Headphones className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4">Dedicated Support</h3>
              <p className="text-base text-gray-600 leading-relaxed">
                Get priority access to our specialized agent support team available 24/7 to assist with bookings and
                inquiries.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section with Looping Video */}
      <section className="py-16 sm:py-20 bg-orange-500 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/30 z-10"></div>
        <div className="container mx-auto px-4 sm:px-6 md:px-12 relative z-20">
          <div className="grid sm:grid-cols-2 gap-10 items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold mb-4 sm:mb-6">Ready to Elevate Your Travel Business?</h2>
              <p className="text-orange-50 mb-8 sm:mb-10 text-lg leading-relaxed">
                Join our network of successful travel agents and gain access to exclusive products, competitive
                commissions, and powerful booking tools.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => setRegisterModalOpen(true)}
                  className="bg-white text-orange-600 hover:bg-orange-50 px-8 sm:px-10 py-3 sm:py-4 rounded-lg font-medium shadow-xl transition-all duration-300 text-base"
                >
                  Register Now
                </button>
                <button
                  onClick={() => openVideoModal("agentTraining")}
                  className="bg-orange-700 text-white hover:bg-orange-800 px-8 sm:px-10 py-3 sm:py-4 rounded-lg font-medium shadow-xl transition-all duration-300 flex items-center justify-center text-base"
                >
                  <Play className="w-5 h-5 sm:w-6 sm:h-6 mr-2" />
                  Schedule a Demo
                </button>
              </div>
            </div>
            <div className="hidden sm:block relative">
              <div className="rounded-xl overflow-hidden shadow-2xl relative">
                <video
                  ref={ctaVideoRef}
                  src={landingPageVideo}
                  className="w-full h-[350px] object-cover"
                  autoPlay
                  loop
                  muted
                  playsInline
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-center justify-center">
                  <button
                    onClick={() => openVideoModal("howItWorks")}
                    className="w-16 h-16 sm:w-20 sm:h-20 bg-orange-500 rounded-full flex items-center justify-center shadow-2xl hover:bg-orange-600 transition-colors"
                  >
                    <Play className="w-6 h-6 sm:w-8 sm:h-8 text-white ml-1" />
                  </button>
                </div>
              </div>
              <div className="absolute -bottom-4 -right-4 bg-white text-orange-600 px-5 py-3 rounded-lg shadow-xl text-sm font-medium">
                Watch how it works
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 sm:py-20 bg-blue-50">
        <div className="container mx-auto px-4 sm:px-6 md:px-12">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-4 sm:mb-6">Stay Updated</h2>
            <p className="text-gray-600 mb-8 sm:mb-10 text-lg">
              Subscribe to our newsletter for the latest industry news, exclusive offers, and agent resources
            </p>
            <form className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto">
              <input
                type="email"
                placeholder="Your email address"
                className="flex-1 px-5 py-3.5 sm:py-4 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent text-base shadow-sm"
              />
              <button
                type="submit"
                className="px-6 sm:px-8 py-3.5 sm:py-4 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-medium rounded-lg shadow-lg hover:shadow-orange-500/20 transition-all duration-300 text-base"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Enhanced Footer with Orange and Blue Theme */}
      <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white py-16 sm:py-20">
        <div className="container mx-auto px-4 sm:px-6 md:px-12">
          <div className="flex flex-col sm:flex-row justify-between items-center mb-12 pb-12 border-b border-gray-700">
            <div className="mb-8 sm:mb-0">
              <div className="flex items-center justify-center sm:justify-start">
                <img src={logo || "/placeholder.svg"} alt="Urbane Travels" className="h-14 sm:h-16" />
                <div className="ml-4">
                  <h3 className="text-xl sm:text-2xl font-bold text-white">Urbane Travels</h3>
                  <p className="text-orange-400 text-sm">A Touch of Exotic</p>
                </div>
              </div>
            </div>

            <div className="w-full sm:w-auto">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <p className="text-gray-300 text-sm sm:text-base whitespace-nowrap">Follow us:</p>
                <div className="flex space-x-4">
                  <a
                    href="#"
                    className="bg-gray-700 hover:bg-orange-600 p-2.5 rounded-full transition-colors duration-300"
                  >
                    <Facebook className="w-5 h-5" />
                  </a>
                  <a
                    href="#"
                    className="bg-gray-700 hover:bg-orange-600 p-2.5 rounded-full transition-colors duration-300"
                  >
                    <Instagram className="w-5 h-5" />
                  </a>
                  <a
                    href="#"
                    className="bg-gray-700 hover:bg-blue-600 p-2.5 rounded-full transition-colors duration-300"
                  >
                    <Twitter className="w-5 h-5" />
                  </a>
                  <a
                    href="#"
                    className="bg-gray-700 hover:bg-orange-600 p-2.5 rounded-full transition-colors duration-300"
                  >
                    <Youtube className="w-5 h-5" />
                  </a>
                  <a
                    href="#"
                    className="bg-gray-700 hover:bg-blue-600 p-2.5 rounded-full transition-colors duration-300"
                  >
                    <Linkedin className="w-5 h-5" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 sm:gap-12">
            <div>
              <h4 className="text-lg font-bold mb-6 text-white border-l-4 border-orange-500 pl-3">About Us</h4>
              <p className="text-gray-300 mb-6 text-sm sm:text-base leading-relaxed">
                Urbane Travel is a premium travel agency platform empowering travel professionals with cutting-edge
                tools, exclusive partnerships, and industry-leading commission rates since 2010.
              </p>
              <div className="flex items-center mt-6">
                <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-2 rounded-full mr-3">
                  <Heart className="w-4 h-4 text-white" />
                </div>
                <p className="text-orange-600 text-sm">Trusted by 5000+ travel agents worldwide</p>
              </div>
            </div>

            <div>
              <h4 className="text-lg font-bold mb-6 text-white border-l-4 border-blue-500 pl-3">Quick Links</h4>
              <ul className="space-y-3">
                {["Home", "About Us", "Services", "Destinations", "Packages", "Contact"].map((item) => (
                  <li key={item}>
                    <a
                      href="#"
                      className="text-gray-300 hover:text-orange-400 transition-colors duration-200 text-sm sm:text-base flex items-center"
                    >
                      <ChevronRight className="w-4 h-4 mr-2 text-orange-500" />
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-bold mb-6 text-white border-l-4 border-orange-500 pl-3">Our Services</h4>
              <ul className="space-y-3">
                {[
                  "Flight Bookings",
                  "Hotel Reservations",
                  "Visa Processing",
                  "Group Packages",
                  "Cruise Bookings",
                  "Travel Insurance",
                ].map((item) => (
                  <li key={item}>
                    <a
                      href="#"
                      className="text-gray-300 hover:text-blue-600 transition-colors duration-200 text-sm sm:text-base flex items-center"
                    >
                      <ChevronRight className="w-4 h-4 mr-2 text-blue-500" />
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-bold mb-6 text-white border-l-4 border-blue-600 pl-3">Contact Us</h4>
              <ul className="space-y-4">
                <li className="flex items-start">
                  <MapPin className="w-5 h-5 text-orange-600 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-400 text-sm sm:text-base">
                    123 Travel Street, Tourism Tower, 5th Floor, New Delhi, India - 110001
                  </span>
                </li>
                <li className="flex items-center">
                  <Mail className="w-5 h-5 text-orange-600 mr-3 flex-shrink-0" />
                  <a
                    href="mailto:contact@urbanetravels.com"
                    className="text-gray-400 hover:text-orange-400 transition-colors text-sm sm:text-base"
                  >
                    contact@urbanetravels.com
                  </a>
                </li>
                <li className="flex items-center">
                  <PhoneCallIcon className="w-5 h-5 text-orange-600 mr-3 flex-shrink-0" />
                  <a
                    href="tel:+911234567890"
                    className="text-gray-400 hover:text-orange-400 transition-colors text-sm sm:text-base"
                  >
                    +91 123 456 7890
                  </a>
                </li>
                <li className="mt-6">
                  <button className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-3 rounded-lg transition-colors flex items-center text-sm sm:text-base shadow-lg">
                    <Headphones className="w-5 h-5 mr-2" />
                    24/7 Agent Support
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-gray-700 flex flex-col sm:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm text-center sm:text-left mb-4 sm:mb-0">
              © {new Date().getFullYear()} Urbane Travels. All rights reserved. IATA Accredited Agency.
            </p>
            <div className="flex flex-wrap gap-4 justify-center sm:justify-end">
              <a href="#" className="text-gray-400 hover:text-orange-400 transition-colors text-sm">
                Privacy Policy
              </a>
              <a href="#" className="text-gray-400 hover:text-orange-400 transition-colors text-sm">
                Terms of Service
              </a>
              <a href="#" className="text-gray-400 hover:text-blue-400 transition-colors text-sm">
                Cookie Policy
              </a>
              <a href="#" className="text-gray-400 hover:text-orange-400 transition-colors text-sm">
                Sitemap
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Login Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-[90%] max-w-md p-6 sm:p-8 relative animate-fade-in">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-6 sm:mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">Agent Login</h2>
              <p className="text-gray-600 mt-2 text-sm sm:text-base">Sign in to your agent dashboard</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700">
                  Email or Mobile Number
                </label>
                <input
                  id="email"
                  name="email"
                  type="text"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter your email or phone number"
                  className="w-full px-4 py-3 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-none text-sm sm:text-base"
                  required
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="password" className="block text-sm font-semibold text-gray-700">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Enter your password"
                  className="w-full px-4 py-3 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-none text-sm sm:text-base"
                  required
                />
              </div>

              <div className="text-right">
                <a href="#" className="text-sm text-orange-600 hover:text-orange-700 hover:underline">
                  Forgot password?
                </a>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-medium py-3 rounded-full transition-all duration-300 shadow-lg hover:shadow-xl text-sm sm:text-base flex items-center justify-center"
              >
                {isLoading ? <Spinner /> : "Sign In"}
              </button>

              <div className="mt-4 text-center text-sm text-gray-600">
                <p>
                  Don't have an account?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setModalOpen(false)
                      setRegisterModalOpen(true)
                    }}
                    className="text-orange-600 hover:text-orange-700 hover:underline font-medium"
                  >
                    Register
                  </button>
                </p>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Registration Modal */}
      {registerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 backdrop-blur-sm overflow-y-auto py-4">
          <div className="bg-white rounded-xl shadow-2xl w-[90%] max-w-4xl p-6 sm:p-8 relative my-8 mx-auto animate-in">
            <button
              onClick={() => setRegisterModalOpen(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-6 sm:mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">Register Your Travel Agency</h2>
              <p className="text-gray-600 mt-2 text-sm sm:text-base">Join our partner network and grow your business</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-10">
              <div>
                <form onSubmit={handleRegisterSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label htmlFor="orgName" className="block text-sm font-semibold text-gray-700">
                      Organization Name
                    </label>
                    <input
                      id="orgName"
                      name="orgName"
                      type="text"
                      value={registerData.orgName}
                      onChange={handleRegisterInputChange}
                      placeholder="Enter your organization name"
                      className="w-full px-4 py-3 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-none text-sm sm:text-base"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="orgAddress" className="block text-sm font-semibold text-gray-700">
                      Organization Address
                    </label>
                    <textarea
                      id="orgAddress"
                      name="orgAddress"
                      value={registerData.orgAddress}
                      onChange={handleRegisterInputChange}
                      placeholder="Enter your organization address"
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-none text-sm sm:text-base"
                      required
                      rows={2}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label htmlFor="gst" className="block text-sm font-semibold text-gray-700">
                        GST Number
                      </label>
                      <input
                        id="gst"
                        name="gst"
                        type="text"
                        value={registerData.gst}
                        onChange={handleRegisterInputChange}
                        placeholder="Enter GST number"
                        className="w-full px-4 py-3 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-none text-sm sm:text-base"
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="yearOfIncorporation" className="block text-sm font-semibold text-gray-700">
                        Year of Incorporation
                      </label>
                      <input
                        id="yearOfIncorporation"
                        name="yearOfIncorporation"
                        type="number"
                        value={registerData.yearOfIncorporation}
                        onChange={handleRegisterInputChange}
                        placeholder="YYYY"
                        className="w-full px-4 py-3 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-none text-sm sm:text-base"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="description" className="block text-sm font-semibold text-gray-700">
                      Business Description
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      value={registerData.description}
                      onChange={handleRegisterInputChange}
                      placeholder="Tell us about your business"
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-none text-sm sm:text-base"
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="contactPersonName" className="block text-sm font-semibold text-gray-700">
                      Contact Person Name
                    </label>
                    <input
                      id="contactPersonName"
                      name="contactPersonName"
                      type="text"
                      value={registerData.contactPersonName}
                      onChange={handleRegisterInputChange}
                      placeholder="Enter contact person name"
                      className="w-full px-4 py-3 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-none text-sm sm:text-base"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label htmlFor="email" className="block text-sm font-semibold text-gray-700">
                        Email
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        value={registerData.email}
                        onChange={handleRegisterInputChange}
                        placeholder="Enter email address"
                        className="w-full px-4 py-3 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-none text-sm sm:text-base"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="phoneNo" className="block text-sm font-semibold text-gray-700">
                        Phone Number
                      </label>
                      <input
                        id="phoneNo"
                        name="phoneNo"
                        type="tel"
                        value={registerData.phoneNo}
                        onChange={handleRegisterInputChange}
                        placeholder="Enter phone number"
                        className="w-full px-4 py-3 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-none text-sm sm:text-base"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="mt-4 w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-medium py-3 sm:py-4 rounded-full transition-all duration-300 shadow-lg hover:shadow-xl text-sm sm:text-base flex items-center justify-center"
                  >
                    {isLoading ? <Spinner /> : "Register Now"}
                  </button>
                </form>
              </div>

              <div className="hidden sm:block">
                <div className="rounded-xl overflow-hidden shadow-xl h-full">
                  <div className="relative h-64">
                    <img
                      src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?q=80&w=2070&auto=format&fit=crop"
                      alt="Travel Agent Dashboard"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end">
                      <div className="p-6">
                        <h3 className="text-xl font-semibold text-white">See how it works</h3>
                        <p className="text-gray-200 text-sm">Watch our demo video to learn more</p>
                      </div>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <button
                        onClick={() => openVideoModal("agentTraining")}
                        className="w-16 h-16 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full flex items-center justify-center shadow-lg hover:from-orange-600 hover:to-orange-700 transition-colors"
                      >
                        <Play className="w-6 h-6 text-white ml-1" />
                      </button>
                    </div>
                  </div>
                  <div className="p-6 bg-gradient-to-br from-gray-50 to-orange-100 h-[calc(100%-16rem)]">
                    <h3 className="text-xl font-semibold text-gray-800 mb-4">Partner Benefits</h3>
                    <ul className="space-y-3">
                      <li className="flex items-start">
                        <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center mr-2 mt-0.5">
                          <svg
                            className="w-4 h-4 text-orange-500"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                          </svg>
                        </div>
                        <span className="text-gray-700 text-sm sm:text-base">Higher commission rates up to 15%</span>
                      </li>
                      <li className="flex items-start">
                        <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center mr-2 mt-0.5">
                          <svg
                            className="w-4 h-4 text-blue-500"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                          </svg>
                        </div>
                        <span className="text-gray-700 text-sm sm:text-base">Dedicated account manager</span>
                      </li>
                      <li className="flex items-start">
                        <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center mr-2 mt-0.5">
                          <svg
                            className="w-4 h-4 text-orange-500"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                          </svg>
                        </div>
                        <span className="text-gray-700 text-sm sm:text-base">Priority support</span>
                      </li>
                      <li className="flex items-start">
                        <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center mr-2 mt-0.5">
                          <svg
                            className="w-4 h-4 text-blue-500"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                          </svg>
                        </div>
                        <span className="text-gray-700 text-sm sm:text-base">Exclusive access to special offers</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Video Modal */}
      {videoModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="relative w-[90%] max-w-4xl bg-black rounded-lg overflow-hidden shadow-2xl">
            <div className="absolute top-4 right-4 flex space-x-3 z-10">
              <button
                onClick={toggleMute}
                className="w-10 h-10 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center text-white transition-colors"
              >
                {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
              <button
                onClick={closeVideoModal}
                className="w-10 h-10 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <video
              ref={videoRef}
              src={currentVideo}
              className="w-full aspect-video"
              controls
              autoPlay
              muted={isMuted}
            />
          </div>
        </div>
      )}
    </div>
  )
}