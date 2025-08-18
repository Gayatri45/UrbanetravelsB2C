"use client"

import { useState, useEffect } from "react"
import { Gift, Award, Clock, Star, Trophy, Users, Calendar } from "lucide-react"

const LuckyDrawSection = () => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  })
  const [isActive, setIsActive] = useState(false)

  // Check if current time is between 12-2 AM
  useEffect(() => {
    const checkActiveTime = () => {
      const now = new Date()
      const hours = now.getHours()
      setIsActive(hours >= 0 && hours < 2) // 12 AM to 2 AM
    }

    checkActiveTime()
    const interval = setInterval(checkActiveTime, 60000) // Check every minute
    return () => clearInterval(interval)
  }, [])

  // Countdown timer
  useEffect(() => {
    // Set the date we're counting down to (next draw date)
    const countDownDate = new Date()
    countDownDate.setDate(countDownDate.getDate() + 3) // 3 days from now
    countDownDate.setHours(0, 0, 0, 0) // Set to midnight

    const updateCountdown = () => {
      const now = new Date().getTime()
      const distance = countDownDate.getTime() - now

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000),
      })
    }

    updateCountdown()
    const interval = setInterval(updateCountdown, 1000)
    return () => clearInterval(interval)
  }, [])

  // Recent winners data
  const recentWinners = [
    {
      name: "Raj Travel Agency",
      prize: "₹50,000 Cash",
      date: "15 May 2024",
      image: "https://randomuser.me/api/portraits/men/32.jpg",
    },
    {
      name: "Horizon Tours",
      prize: "Dubai Trip",
      date: "1 May 2024",
      image: "https://randomuser.me/api/portraits/women/44.jpg",
    },
    {
      name: "Sky Voyages",
      prize: "MacBook Pro",
      date: "15 Apr 2024",
      image: "https://randomuser.me/api/portraits/men/67.jpg",
    },
    {
      name: "Sunshine Travels",
      prize: "₹25,000 Cash",
      date: "1 Apr 2024",
      image: "https://randomuser.me/api/portraits/women/28.jpg",
    },
  ]

  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-white to-orange-50 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-orange-500 rounded-full opacity-5 -translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-blue-500 rounded-full opacity-5 translate-x-1/3 translate-y-1/3"></div>

      <div className="container mx-auto px-4 sm:px-6 md:px-12 relative z-10">
        <div className="text-center mb-12 md:mb-16">
          <div className="inline-flex items-center justify-center bg-orange-100 text-orange-600 px-4 py-1.5 rounded-full text-sm font-medium mb-4">
            <Gift className="w-4 h-4 mr-2" />
            Exclusive for Partners
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-800 mb-4">
            Agent <span className="text-orange-500">Lucky Draw</span> Program
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Book more, win more! Our exclusive lucky draw program rewards our top-performing travel partners with
            exciting prizes.
          </p>
          <div className="w-24 h-1 bg-orange-500 mx-auto mt-6"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          {/* Left side - Lucky Draw Info */}
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-orange-100 transform transition-all duration-500 hover:shadow-2xl hover:-translate-y-1">
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6 md:p-8">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl md:text-3xl font-bold text-white">Next Lucky Draw</h3>
                {isActive && (
                  <div className="flex items-center bg-white text-orange-600 px-3 py-1.5 rounded-full animate-pulse">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    <span className="text-sm font-bold">Active Now</span>
                  </div>
                )}
              </div>
              <p className="text-orange-100 mt-2">Every booking increases your chances to win!</p>
            </div>

            <div className="p-6 md:p-8">
              {/* Countdown Timer */}
              <div className="mb-8">
                <p className="text-gray-600 mb-4 flex items-center">
                  <Clock className="w-5 h-5 mr-2 text-orange-500" />
                  Time remaining until next draw:
                </p>
                <div className="grid grid-cols-4 gap-2 md:gap-4">
                  {[
                    { label: "Days", value: timeLeft.days },
                    { label: "Hours", value: timeLeft.hours },
                    { label: "Minutes", value: timeLeft.minutes },
                    { label: "Seconds", value: timeLeft.seconds },
                  ].map((item, index) => (
                    <div key={index} className="text-center">
                      <div className="bg-gradient-to-br from-orange-50 to-blue-50 border border-orange-200 rounded-lg p-3 md:p-4">
                        <div className="text-2xl md:text-3xl font-bold text-gray-800">{item.value}</div>
                      </div>
                      <div className="text-xs md:text-sm text-gray-500 mt-1">{item.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Prize Information */}
              <div className="space-y-4 mb-8">
                <h4 className="text-xl font-bold text-gray-800 flex items-center">
                  <Trophy className="w-5 h-5 mr-2 text-orange-500" />
                  Grand Prizes
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center p-4 bg-gradient-to-r from-orange-50 to-orange-100 rounded-lg">
                    <Award className="w-8 h-8 text-orange-500 mr-3" />
                    <div>
                      <div className="font-bold text-gray-800">1st Prize</div>
                      <div className="text-orange-600">₹1,00,000 Cash</div>
                    </div>
                  </div>
                  <div className="flex items-center p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg">
                    <Award className="w-8 h-8 text-blue-500 mr-3" />
                    <div>
                      <div className="font-bold text-gray-800">2nd Prize</div>
                      <div className="text-blue-600">International Trip</div>
                    </div>
                  </div>
                  <div className="flex items-center p-4 bg-gradient-to-r from-orange-50 to-orange-100 rounded-lg">
                    <Award className="w-8 h-8 text-orange-500 mr-3" />
                    <div>
                      <div className="font-bold text-gray-800">3rd Prize</div>
                      <div className="text-orange-600">MacBook Pro</div>
                    </div>
                  </div>
                  <div className="flex items-center p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg">
                    <Award className="w-8 h-8 text-blue-500 mr-3" />
                    <div>
                      <div className="font-bold text-gray-800">4th-10th Prize</div>
                      <div className="text-blue-600">₹10,000 Cash Each</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Eligibility */}
              <div>
                <h4 className="text-xl font-bold text-gray-800 flex items-center mb-4">
                  <Users className="w-5 h-5 mr-2 text-orange-500" />
                  How to Qualify
                </h4>
                <ul className="space-y-2">
                  <li className="flex items-start">
                    <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                      <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-gray-700">Book minimum 10 tickets in the qualifying period</span>
                  </li>
                  <li className="flex items-start">
                    <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                      <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-gray-700">Each booking gives you one entry in the lucky draw</span>
                  </li>
                  <li className="flex items-start">
                    <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                      <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-gray-700">International bookings get 2x entries</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8">
                <button className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white py-3 md:py-4 rounded-lg font-medium shadow-lg hover:shadow-orange-500/20 transition-all duration-300 flex items-center justify-center">
                  <Calendar className="w-5 h-5 mr-2" />
                  View Draw Schedule
                </button>
              </div>
            </div>
          </div>

          {/* Right side - Recent Winners */}
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
              <Star className="w-6 h-6 mr-2 text-orange-500" />
              Recent Lucky Draw Winners
            </h3>

            <div className="space-y-4">
              {recentWinners.map((winner, index) => (
                <div
                  key={index}
                  className="bg-white rounded-xl p-4 md:p-6 shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100 flex items-center"
                >
                  <div className="relative mr-4">
                    <img
                      src={winner.image || "/placeholder.svg"}
                      alt={winner.name}
                      className="w-16 h-16 rounded-full object-cover border-2 border-orange-500"
                    />
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      {index + 1}
                    </div>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-800">{winner.name}</h4>
                    <p className="text-orange-600 font-medium">{winner.prize}</p>
                    <div className="flex items-center mt-1 text-sm text-gray-500">
                      <Calendar className="w-4 h-4 mr-1" />
                      {winner.date}
                    </div>
                  </div>
                  <div className="hidden md:block">
                    <div className="bg-orange-100 text-orange-600 px-3 py-1 rounded-full text-sm font-medium">
                      Winner
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl border border-blue-200">
              <div className="flex items-start">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                  <Trophy className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-lg">Could you be our next winner?</h4>
                  <p className="text-gray-600 mt-1">
                    Register now and start booking to participate in our exclusive lucky draw program!
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default LuckyDrawSection
