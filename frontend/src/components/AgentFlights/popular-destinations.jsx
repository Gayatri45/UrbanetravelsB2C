"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { ArrowRight, MapPin, Calendar, TrendingUp } from "lucide-react"

export default function PopularDestinations() {
  const [activeTab, setActiveTab] = useState("domestic")

  const destinations = {
    domestic: [
      {
        city: "Goa",
        image: "https://placehold.co/400x300",
        price: "₹4,999",
        discount: "30% OFF",
        rating: 4.8,
        reviews: 320,
        trending: true,
      },
      {
        city: "Kerala",
        image: "https://placehold.co/400x300",
        price: "₹6,499",
        discount: "25% OFF",
        rating: 4.7,
        reviews: 285,
        trending: true,
      },
      {
        city: "Jaipur",
        image: "https://placehold.co/400x300",
        price: "₹3,999",
        discount: "20% OFF",
        rating: 4.6,
        reviews: 210,
      },
      {
        city: "Shimla",
        image: "https://placehold.co/400x300",
        price: "₹5,499",
        discount: "15% OFF",
        rating: 4.5,
        reviews: 180,
      },
    ],
    international: [
      {
        city: "Dubai",
        image: "https://placehold.co/400x300",
        price: "₹28,999",
        discount: "20% OFF",
        rating: 4.9,
        reviews: 450,
        trending: true,
      },
      {
        city: "Singapore",
        image: "https://placehold.co/400x300",
        price: "₹32,499",
        discount: "15% OFF",
        rating: 4.8,
        reviews: 380,
        trending: true,
      },
      {
        city: "Bangkok",
        image: "https://placehold.co/400x300",
        price: "₹22,999",
        discount: "25% OFF",
        rating: 4.7,
        reviews: 320,
      },
      {
        city: "Bali",
        image: "https://placehold.co/400x300",
        price: "₹35,499",
        discount: "10% OFF",
        rating: 4.9,
        reviews: 410,
      },
    ],
  }

  return (
    <div>
      <div className="text-center mb-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Popular Destinations</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Explore our most popular flight routes with exclusive deals and offers
          </p>
        </motion.div>
      </div>

      <div className="flex justify-center mb-8">
        <div className="inline-flex bg-gray-100 rounded-full p-1">
          <button
            onClick={() => setActiveTab("domestic")}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
              activeTab === "domestic" ? "bg-orange-500 text-white shadow-md" : "text-gray-700 hover:text-orange-600"
            }`}
          >
            Domestic
          </button>
          <button
            onClick={() => setActiveTab("international")}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
              activeTab === "international"
                ? "bg-orange-500 text-white shadow-md"
                : "text-gray-700 hover:text-orange-600"
            }`}
          >
            International
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {destinations[activeTab].map((destination, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="group rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 bg-white"
          >
            <div className="relative h-48 overflow-hidden">
              <img
                src={destination.image || "/placeholder.svg"}
                alt={destination.city}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"></div>

              {destination.trending && (
                <div className="absolute top-3 left-3 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  Trending
                </div>
              )}

              <div className="absolute top-3 right-3 bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                {destination.discount}
              </div>

              <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end">
                <div>
                  <h3 className="text-xl font-bold text-white">{destination.city}</h3>
                  <div className="flex items-center mt-1">
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <svg
                          key={i}
                          className={`w-3 h-3 ${
                            i < Math.floor(destination.rating) ? "text-yellow-400" : "text-gray-300"
                          }`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                    <span className="text-xs text-gray-300 ml-1">({destination.reviews})</span>
                  </div>
                </div>
                <div className="bg-white/90 backdrop-blur-sm text-orange-600 font-bold px-3 py-1 rounded-lg text-sm">
                  {destination.price}
                </div>
              </div>
            </div>

            <div className="p-4">
              <div className="flex items-center text-gray-600 text-sm mb-3">
                <div className="flex items-center mr-4">
                  <MapPin className="w-4 h-4 mr-1 text-orange-500" />
                  <span>Popular Area</span>
                </div>
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-1 text-orange-500" />
                  <span>Best Time: Now</span>
                </div>
              </div>

              <button className="w-full py-2 mt-2 bg-orange-50 text-orange-600 font-medium rounded-lg hover:bg-orange-100 transition-colors flex items-center justify-center group-hover:bg-orange-500 group-hover:text-white">
                View Deals
                <ArrowRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-10 text-center">
        <button className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-md inline-flex items-center">
          Explore All Destinations
          <ArrowRight className="w-4 h-4 ml-2" />
        </button>
      </div>
    </div>
  )
}
