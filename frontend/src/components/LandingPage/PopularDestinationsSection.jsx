"use client"

import { useState } from "react"
import { MapPin, Star, TrendingUp, Users, Calendar, ArrowRight } from "lucide-react"

const PopularDestinationsSection = () => {
  const [activeTab, setActiveTab] = useState("domestic")

  const destinations = {
    domestic: [
      {
        name: "Goa",
        image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=2074&auto=format&fit=crop",
        rating: 4.8,
        reviews: 1240,
        price: "₹12,999",
        trending: true,
        description: "Sun-kissed beaches, vibrant nightlife, and Portuguese heritage",
      },
      {
        name: "Kerala",
        image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?q=80&w=2070&auto=format&fit=crop",
        rating: 4.9,
        reviews: 1560,
        price: "₹15,499",
        trending: true,
        description: "Serene backwaters, lush greenery, and Ayurvedic wellness",
      },
      {
        name: "Rajasthan",
        image: "https://images.unsplash.com/photo-1599661046289-e31897846e41?q=80&w=2070&auto=format&fit=crop",
        rating: 4.7,
        reviews: 980,
        price: "₹18,999",
        trending: false,
        description: "Royal palaces, majestic forts, and vibrant culture",
      },
      {
        name: "Himachal Pradesh",
        image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?q=80&w=2070&auto=format&fit=crop",
        rating: 4.6,
        reviews: 870,
        price: "₹14,499",
        trending: false,
        description: "Snow-capped mountains, adventure sports, and scenic beauty",
      },
      {
        name: "Andaman & Nicobar",
        image: "https://images.unsplash.com/photo-1589381855733-8dede5e0e7a1?q=80&w=2070&auto=format&fit=crop",
        rating: 4.9,
        reviews: 760,
        price: "₹24,999",
        trending: true,
        description: "Pristine beaches, coral reefs, and water activities",
      },
      {
        name: "Ladakh",
        image: "https://images.unsplash.com/photo-1589813611914-a283f2fa9d83?q=80&w=2070&auto=format&fit=crop",
        rating: 4.8,
        reviews: 650,
        price: "₹22,499",
        trending: true,
        description: "Breathtaking landscapes, Buddhist monasteries, and adventure",
      },
    ],
    international: [
      {
        name: "Dubai",
        image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=2070&auto=format&fit=crop",
        rating: 4.7,
        reviews: 2140,
        price: "₹45,999",
        trending: true,
        description: "Futuristic architecture, luxury shopping, and desert adventures",
      },
      {
        name: "Thailand",
        image: "https://images.unsplash.com/photo-1528181304800-259b08848526?q=80&w=2070&auto=format&fit=crop",
        rating: 4.6,
        reviews: 1890,
        price: "₹35,499",
        trending: true,
        description: "Tropical beaches, ornate temples, and vibrant street life",
      },
      {
        name: "Singapore",
        image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?q=80&w=2052&auto=format&fit=crop",
        rating: 4.8,
        reviews: 1670,
        price: "₹52,999",
        trending: false,
        description: "Modern cityscape, diverse cuisine, and family attractions",
      },
      {
        name: "Maldives",
        image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?q=80&w=2065&auto=format&fit=crop",
        rating: 4.9,
        reviews: 1450,
        price: "₹75,999",
        trending: true,
        description: "Overwater bungalows, crystal clear waters, and marine life",
      },
      {
        name: "Bali",
        image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?q=80&w=2038&auto=format&fit=crop",
        rating: 4.7,
        reviews: 1980,
        price: "₹42,499",
        trending: true,
        description: "Lush rice terraces, spiritual temples, and vibrant arts scene",
      },
      {
        name: "Switzerland",
        image: "https://images.unsplash.com/photo-1527668752968-14dc70a27c95?q=80&w=2070&auto=format&fit=crop",
        rating: 4.8,
        reviews: 1240,
        price: "₹85,999",
        trending: false,
        description: "Alpine scenery, charming villages, and outdoor adventures",
      },
    ],
  }

  return (
    <section className="py-12 md:py-24 bg-gradient-to-b from-white to-orange-50 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-40 left-0 w-64 h-64 bg-orange-500 rounded-full opacity-5"></div>
      <div className="absolute bottom-20 right-10 w-80 h-80 bg-blue-500 rounded-full opacity-5"></div>

      <div className="container mx-auto px-4 sm:px-6 md:px-12 relative z-10">
        <div className="text-center mb-12 md:mb-16">
          <div className="inline-flex items-center justify-center bg-orange-100 text-orange-600 px-4 py-1.5 rounded-full text-sm font-medium mb-4">
            <MapPin className="w-4 h-4 mr-2" />
            Top Destinations
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-800 mb-4">
            Popular <span className="text-orange-500">Destinations</span>
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Discover the most sought-after destinations with exclusive agent rates and commission opportunities.
          </p>
          <div className="w-24 h-1 bg-orange-500 mx-auto mt-6"></div>
        </div>

        {/* Tabs */}
        <div className="flex justify-center mb-10">
          <div className="inline-flex bg-white rounded-full shadow-md p-1.5">
            <button
              onClick={() => setActiveTab("domestic")}
              className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
                activeTab === "domestic"
                  ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              Domestic
            </button>
            <button
              onClick={() => setActiveTab("international")}
              className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
                activeTab === "international"
                  ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              International
            </button>
          </div>
        </div>

        {/* Destinations Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {destinations[activeTab].map((destination, index) => (
            <div
              key={index}
              className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 group border border-gray-100"
            >
              <div className="relative h-56 md:h-64 overflow-hidden">
                <img
                  src={destination.image || "/placeholder.svg"}
                  alt={destination.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>

                {/* Price Badge */}
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm text-orange-600 font-bold px-3 py-1.5 rounded-full shadow-lg">
                  From {destination.price}
                </div>

                {/* Trending Badge */}
                {destination.trending && (
                  <div className="absolute top-4 left-4 bg-orange-500 text-white px-3 py-1.5 rounded-full shadow-lg flex items-center">
                    <TrendingUp className="w-3.5 h-3.5 mr-1" />
                    <span className="text-xs font-medium">Trending</span>
                  </div>
                )}

                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="text-2xl font-bold text-white mb-1">{destination.name}</h3>
                  <p className="text-white/90 text-sm line-clamp-2">{destination.description}</p>
                </div>
              </div>

              <div className="p-5">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center">
                    <div className="flex items-center">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="ml-1 font-medium">{destination.rating}</span>
                    </div>
                    <span className="mx-2 text-gray-300">•</span>
                    <div className="text-gray-600 text-sm">{destination.reviews} reviews</div>
                  </div>
                  <div
                    className={`text-xs font-medium px-2 py-1 rounded ${
                      activeTab === "domestic" ? "bg-orange-100 text-orange-600" : "bg-blue-100 text-blue-600"
                    }`}
                  >
                    {activeTab === "domestic" ? "Domestic" : "International"}
                  </div>
                </div>

                <div className="flex items-center text-gray-600 text-sm mb-4">
                  <div className="flex items-center mr-4">
                    <Calendar className="w-4 h-4 mr-1 text-gray-400" />
                    <span>5-7 days</span>
                  </div>
                  <div className="flex items-center">
                    <Users className="w-4 h-4 mr-1 text-gray-400" />
                    <span>Family friendly</span>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                  <div>
                    <p className="text-xs text-gray-500">Agent commission</p>
                    <p className={`font-bold ${activeTab === "domestic" ? "text-orange-600" : "text-blue-600"}`}>
                      {activeTab === "domestic" ? "Up to 12%" : "Up to 15%"}
                    </p>
                  </div>
                  <a
                    href="#"
                    className={`flex items-center font-medium text-sm ${
                      activeTab === "domestic" ? "text-orange-600" : "text-blue-600"
                    } group-hover:underline`}
                  >
                    View Packages
                    <ArrowRight className="ml-1 w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* View All Button */}
        <div className="mt-10 md:mt-12 text-center">
          <button className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-8 py-3 rounded-full font-medium shadow-lg hover:shadow-orange-500/20 transition-all duration-300 inline-flex items-center">
            View All Destinations
            <ArrowRight className="ml-2 w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  )
}

export default PopularDestinationsSection
