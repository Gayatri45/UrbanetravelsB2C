"use client"
import { motion } from "framer-motion"
import { Shield, Check, TrendingDown, Search, CreditCard, RefreshCw } from "lucide-react"

export default function FareGuaranteeSection() {
  return (
    <div className="relative">
      {/* Background Elements */}
      <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-orange-100 rounded-full opacity-20 transform -translate-x-1/2 -translate-y-1/2 z-0"></div>
      <div className="absolute top-1/4 right-1/4 w-48 h-48 bg-blue-100 rounded-full opacity-20 transform translate-x-1/2 -translate-y-1/2 z-0"></div>

      <div className="relative z-10">
        <div className="text-center mb-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-700 px-4 py-2 rounded-full mb-6">
              <Shield className="w-4 h-4" />
              <span className="text-sm font-medium">Urbane Travels Promise</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">We Guarantee the Lowest Fares</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              At Urbane Travels, we're committed to offering you the best prices on flight tickets. Our lowest fare
              guarantee ensures that you'll always get the best deal when booking with us.
            </p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <motion.div
            className="lg:col-span-5"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-8 text-white relative overflow-hidden shadow-xl">
              {/* Decorative elements */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-12 -mb-12"></div>

              <div className="relative">
                <div className="flex justify-between items-start mb-6">
                  <h3 className="text-2xl font-bold">Price Match Promise</h3>
                  <div className="bg-white/20 p-2 rounded-lg">
                    <TrendingDown className="w-6 h-6" />
                  </div>
                </div>

                <p className="mb-6 text-orange-100">
                  Found a lower price elsewhere? We'll match it and give you an additional 5% discount as a bonus!
                </p>

                <div className="space-y-4 mb-6">
                  <div className="flex items-center">
                    <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center mr-3">
                      <Check className="w-4 h-4" />
                    </div>
                    <span>Valid for identical flights and dates</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center mr-3">
                      <Check className="w-4 h-4" />
                    </div>
                    <span>Claim within 24 hours of booking</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center mr-3">
                      <Check className="w-4 h-4" />
                    </div>
                    <span>Applies to all published fares online</span>
                  </div>
                </div>

                <button className="bg-white text-orange-600 px-6 py-3 rounded-lg font-semibold hover:bg-orange-50 transition-colors shadow-md">
                  Learn How to Claim
                </button>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="lg:col-span-7"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow border border-gray-100">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <Search className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Comprehensive Search</h3>
                <p className="text-gray-600 mb-4">
                  Our advanced algorithms scan over 500+ airlines and travel websites to find you the absolute best
                  deals.
                </p>
                <div className="flex items-center text-blue-600">
                  <span className="text-sm font-medium">500+ sources checked</span>
                  <div className="ml-auto bg-blue-50 px-2 py-1 rounded text-xs font-medium">Real-time</div>
                </div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow border border-gray-100">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                  <CreditCard className="w-6 h-6 text-orange-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Transparent Pricing</h3>
                <p className="text-gray-600 mb-4">
                  No hidden charges or surprise fees. What you see is what you pay, with all taxes and charges clearly
                  displayed.
                </p>
                <div className="flex items-center text-orange-600">
                  <span className="text-sm font-medium">100% transparent</span>
                  <div className="ml-auto bg-orange-50 px-2 py-1 rounded text-xs font-medium">Guaranteed</div>
                </div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow border border-gray-100">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Price Drop Protection</h3>
                <p className="text-gray-600 mb-4">
                  If the price drops after you book, we'll refund you the difference automatically within 24 hours.
                </p>
                <div className="flex items-center text-green-600">
                  <span className="text-sm font-medium">24-hour protection</span>
                  <div className="ml-auto bg-green-50 px-2 py-1 rounded text-xs font-medium">Automatic</div>
                </div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow border border-gray-100">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <RefreshCw className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Best Deals Guaranteed</h3>
                <p className="text-gray-600 mb-4">
                  Our advanced algorithms constantly scan for the best prices across all airlines and travel websites.
                </p>
                <div className="flex items-center text-blue-600">
                  <span className="text-sm font-medium">Updated every minute</span>
                  <div className="ml-auto bg-blue-50 px-2 py-1 rounded text-xs font-medium">AI-powered</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
