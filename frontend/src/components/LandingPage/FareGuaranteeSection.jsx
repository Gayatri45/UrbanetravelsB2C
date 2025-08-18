"use client"

import { Shield, CheckCircle, AlertTriangle, DollarSign, Zap, RefreshCw } from "lucide-react"

const FareGuaranteeSection = () => {
  const guaranteeFeatures = [
    {
      icon: <Shield className="w-8 h-8 text-white" />,
      title: "Lowest Fare Guarantee",
      description:
        "If you find a lower fare within 24 hours of booking, we'll refund the difference plus give you a 5% discount on your next booking.",
      color: "from-orange-500 to-orange-600",
      textColor: "text-orange-600",
      bgColor: "bg-orange-50",
      borderColor: "border-orange-200",
    },
    {
      icon: <RefreshCw className="w-8 h-8 text-white" />,
      title: "Free Cancellation",
      description: "Cancel your booking up to 24 hours before departure and get a full refund with no questions asked.",
      color: "from-blue-500 to-blue-600",
      textColor: "text-blue-600",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
    },
    {
      icon: <Zap className="w-8 h-8 text-white" />,
      title: "Price Drop Protection",
      description: "If the fare drops after you book, we'll automatically refund the difference to your account.",
      color: "from-orange-500 to-orange-600",
      textColor: "text-orange-600",
      bgColor: "bg-orange-50",
      borderColor: "border-orange-200",
    },
  ]

  return (
    <section className="py-16 md:py-24 bg-white relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-orange-50 rounded-bl-full opacity-70"></div>
      <div className="absolute bottom-0 left-0 w-1/4 h-1/4 bg-blue-50 rounded-tr-full opacity-70"></div>

      <div className="container mx-auto px-4 sm:px-6 md:px-12 relative z-10">
        <div className="text-center mb-12 md:mb-16">
          <div className="inline-flex items-center justify-center bg-orange-100 text-orange-600 px-4 py-1.5 rounded-full text-sm font-medium mb-4">
            <Shield className="w-4 h-4 mr-2" />
            Agent Exclusive
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-800 mb-4">
            Our <span className="text-orange-500">Fare Guarantee</span> Promise
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            We stand behind our prices with industry-leading guarantees that give you and your customers complete peace
            of mind.
          </p>
          <div className="w-24 h-1 bg-orange-500 mx-auto mt-6"></div>
        </div>

        {/* Main content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-10">
          {guaranteeFeatures.map((feature, index) => (
            <div
              key={index}
              className={`rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border ${feature.borderColor}`}
            >
              <div className={`bg-gradient-to-r ${feature.color} p-6 md:p-8`}>
                <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-white">{feature.title}</h3>
              </div>
              <div className={`${feature.bgColor} p-6 md:p-8`}>
                <p className="text-gray-700 mb-6">{feature.description}</p>
                <ul className="space-y-3">
                  <li className="flex items-start">
                    <CheckCircle className={`w-5 h-5 ${feature.textColor} mr-2 mt-0.5 flex-shrink-0`} />
                    <span className="text-gray-700">No hidden fees or charges</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className={`w-5 h-5 ${feature.textColor} mr-2 mt-0.5 flex-shrink-0`} />
                    <span className="text-gray-700">Simple, hassle-free process</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className={`w-5 h-5 ${feature.textColor} mr-2 mt-0.5 flex-shrink-0`} />
                    <span className="text-gray-700">Dedicated support team</span>
                  </li>
                </ul>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-12 md:mt-16 bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl overflow-hidden shadow-xl">
          <div className="p-6 md:p-10 flex flex-col md:flex-row items-center justify-between">
            <div className="mb-6 md:mb-0 md:mr-8">
              <h3 className="text-xl md:text-2xl font-bold text-white mb-2">100% Satisfaction Guarantee</h3>
              <p className="text-orange-100">
                Our guarantees are backed by our commitment to excellence and customer satisfaction.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <button className="bg-white text-orange-600 hover:bg-orange-50 px-6 md:px-8 py-3 rounded-lg font-medium shadow-lg transition-all duration-300 whitespace-nowrap flex items-center justify-center">
                <DollarSign className="w-5 h-5 mr-2" />
                View Pricing
              </button>
              <button className="bg-orange-700 text-white hover:bg-orange-800 px-6 md:px-8 py-3 rounded-lg font-medium shadow-lg transition-all duration-300 whitespace-nowrap flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 mr-2" />
                Report Price Difference
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default FareGuaranteeSection
