"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Plane, Ticket, Award, Calendar, CreditCard, Tag } from "lucide-react"

export default function PromotionSection() {
  const [activePromo, setActivePromo] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setActivePromo((prev) => (prev + 1) % 3)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const promotions = [
    {
      id: 1,
      title: "Free Seats for 2 Months",
      description: "Book now and enjoy free seats on all domestic flights for the first 2 months.",
      icon: <Plane className="w-8 h-8 text-white" />,
      color: "bg-orange-500",
      gradient: "from-orange-500 to-orange-600",
      secondaryIcon: <Calendar className="w-6 h-6 text-orange-500" />,
      features: [
        "Valid on all domestic routes",
        "Book between now and next 60 days",
        "No hidden charges",
        "Fully refundable tickets",
      ],
    },
    {
      id: 2,
      title: "Zero Convenience Fee",
      description: "No convenience charges on flight tickets for the first 2 months of booking.",
      icon: <Ticket className="w-8 h-8 text-white" />,
      color: "bg-blue-500",
      gradient: "from-blue-500 to-blue-600",
      secondaryIcon: <CreditCard className="w-6 h-6 text-blue-500" />,
      features: [
        "Save up to ₹1,000 per booking",
        "Applicable on all payment methods",
        "No minimum booking amount",
        "Valid for both domestic and international flights",
      ],
    },
    {
      id: 3,
      title: "Lowest Fare Guarantee",
      description: "We assure you the lowest fares compared to all other travel websites and agencies.",
      icon: <Award className="w-8 h-8 text-white" />,
      color: "bg-green-500",
      gradient: "from-green-500 to-green-600",
      secondaryIcon: <Tag className="w-6 h-6 text-green-500" />,
      features: [
        "Found cheaper? Get 2X the difference back",
        "Comprehensive price comparison",
        "Best deals across 500+ airlines",
        "Price drop protection for 24 hours",
      ],
    },
  ]

  return (
    <div className="space-y-12">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Exclusive Offers Just For You</h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Take advantage of our limited-time promotions and save big on your next journey
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {promotions.map((promo, index) => (
          <motion.div
            key={promo.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 bg-white`}
          >
            <div className={`h-3 bg-gradient-to-r ${promo.gradient}`}></div>
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className={`w-16 h-16 rounded-xl ${promo.color} flex items-center justify-center shadow-md`}>
                  {promo.icon}
                </div>
                <div className="bg-gray-100 rounded-full px-3 py-1 text-xs font-semibold text-gray-600">
                  Limited Time
                </div>
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-2">{promo.title}</h3>
              <p className="text-gray-600 mb-6">{promo.description}</p>

              <div className="space-y-3 mb-6">
                {promo.features.map((feature, i) => (
                  <div key={i} className="flex items-center">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center ${promo.color} mr-3`}>
                      <svg
                        className="w-3 h-3 text-white"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
                      </svg>
                    </div>
                    <span className="text-gray-700 text-sm">{feature}</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center">
                <div className="flex items-center">
                  {promo.secondaryIcon}
                  <span className="ml-2 text-sm font-medium text-gray-500">Limited Offer</span>
                </div>
                <button
                  className={`px-4 py-2 rounded-lg text-white font-medium ${promo.color} hover:opacity-90 transition-opacity`}
                >
                  Claim Now
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Mobile Carousel Indicators */}
      <div className="md:hidden flex justify-center space-x-2 mt-4">
        {promotions.map((_, index) => (
          <button
            key={index}
            onClick={() => setActivePromo(index)}
            className={`w-3 h-3 rounded-full ${
              activePromo === index ? "bg-orange-500" : "bg-gray-300"
            } transition-colors`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  )
}
