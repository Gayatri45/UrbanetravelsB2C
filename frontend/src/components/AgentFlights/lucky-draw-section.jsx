"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Clock, Gift, Calendar, Bell, Award } from "lucide-react"

export default function LuckyDrawSection() {
  const [hours, setHours] = useState(0)
  const [minutes, setMinutes] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [isNightTime, setIsNightTime] = useState(false)

  // Calculate time until next midnight lucky draw (12 AM - 2 AM)
  useEffect(() => {
    const calculateTimeUntilLuckyDraw = () => {
      const now = new Date()
      const currentHour = now.getHours()

      // Check if we're currently in the lucky draw time (12 AM - 2 AM)
      if (currentHour >= 0 && currentHour < 2) {
        setIsNightTime(true)
        // Calculate time remaining in the current lucky draw
        const endTime = new Date(now)
        endTime.setHours(2, 0, 0, 0)
        const diff = endTime.getTime() - now.getTime()

        setHours(Math.floor(diff / (1000 * 60 * 60)))
        setMinutes(Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)))
        setSeconds(Math.floor((diff % (1000 * 60)) / 1000))
      } else {
        setIsNightTime(false)
        // Calculate time until next lucky draw
        const nextDay = new Date(now)
        if (currentHour >= 2) {
          nextDay.setDate(nextDay.getDate() + 1)
        }
        nextDay.setHours(0, 0, 0, 0)
        const diff = nextDay.getTime() - now.getTime()

        setHours(Math.floor(diff / (1000 * 60 * 60)))
        setMinutes(Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)))
        setSeconds(Math.floor((diff % (1000 * 60)) / 1000))
      }
    }

    calculateTimeUntilLuckyDraw()
    const timer = setInterval(calculateTimeUntilLuckyDraw, 1000)
    return () => clearInterval(timer)
  }, [])

  const timeDigit = (value) => {
    return value < 10 ? `0${value}` : value
  }

  return (
    <div className="relative">
      {/* Background Elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-orange-100 rounded-full opacity-30 -mr-32 -mt-32 z-0"></div>
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-100 rounded-full opacity-30 -ml-24 -mb-24 z-0"></div>

      <div className="relative z-10">
        <div className="text-center mb-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Midnight Lucky Draw</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Book your flight between 12 AM and 2 AM for a chance to win a free ticket!
            </p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="overflow-hidden rounded-lg shadow-lg">
              <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6 text-white">
                <div className="flex justify-between items-start">
                  <h3 className="text-2xl font-bold">Midnight Special</h3>
                  <Clock className="w-6 h-6" />
                </div>
                <p className="mt-2 text-orange-100">Every night from 12 AM to 2 AM</p>
              </div>

              <div className="p-6 bg-white">
                <div className="mb-6">
                  <div className="flex justify-center mb-4">
                    {isNightTime ? (
                      <div className="bg-green-100 text-green-700 px-4 py-2 rounded-full flex items-center">
                        <span className="animate-pulse mr-2">●</span>
                        Lucky Draw Active Now!
                      </div>
                    ) : (
                      <div className="text-center">
                        <p className="text-gray-600 mb-2">Next Lucky Draw Starts In:</p>
                        <div className="flex justify-center gap-4">
                          <div className="bg-orange-50 rounded-lg p-3 w-20 text-center">
                            <div className="text-2xl font-bold text-orange-600">{timeDigit(hours)}</div>
                            <div className="text-xs text-gray-500 mt-1">Hours</div>
                          </div>
                          <div className="bg-orange-50 rounded-lg p-3 w-20 text-center">
                            <div className="text-2xl font-bold text-orange-600">{timeDigit(minutes)}</div>
                            <div className="text-xs text-gray-500 mt-1">Minutes</div>
                          </div>
                          <div className="bg-orange-50 rounded-lg p-3 w-20 text-center">
                            <div className="text-2xl font-bold text-orange-600">{timeDigit(seconds)}</div>
                            <div className="text-xs text-gray-500 mt-1">Seconds</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start">
                    <div className="bg-orange-100 p-2 rounded-full mr-4">
                      <Gift className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">Win a Free Flight Ticket</h4>
                      <p className="text-gray-600 text-sm">
                        Every booking made during the lucky draw hours automatically enters the contest.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="bg-orange-100 p-2 rounded-full mr-4">
                      <Calendar className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">Daily Winners</h4>
                      <p className="text-gray-600 text-sm">
                        Winners are announced every day at 3 PM. Check your email for results.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="bg-orange-100 p-2 rounded-full mr-4">
                      <Bell className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">Get Notified</h4>
                      <p className="text-gray-600 text-sm">
                        Set a reminder to book during the lucky draw hours and increase your chances.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  <button className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-medium">
                    {isNightTime ? "Book Now" : "Set Reminder"}
                  </button>
                  <button className="border border-orange-200 text-orange-600 hover:bg-orange-50 px-4 py-2 rounded-lg font-medium">
                    View Past Winners
                  </button>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="relative"
          >
            <div className="relative bg-blue-600 rounded-2xl overflow-hidden shadow-xl">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500 rounded-full -mr-16 -mt-16"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-blue-500 rounded-full -ml-12 -mb-12"></div>

              <div className="relative p-8 text-white">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-2xl font-bold mb-2">Recent Winners</h3>
                    <p className="text-blue-100">See who got lucky in our midnight draws</p>
                  </div>
                  <Award className="w-10 h-10 text-yellow-300" />
                </div>

                <div className="space-y-4">
                  {[
                    { name: "Rahul Sharma", destination: "Mumbai to Delhi", date: "Yesterday" },
                    { name: "Priya Patel", destination: "Bangalore to Goa", date: "2 days ago" },
                    { name: "Amit Singh", destination: "Delhi to Jaipur", date: "3 days ago" },
                  ].map((winner, index) => (
                    <div key={index} className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold mr-3">
                          {winner.name.charAt(0)}
                        </div>
                        <div>
                          <h4 className="font-semibold">{winner.name}</h4>
                          <p className="text-sm text-blue-100">{winner.destination}</p>
                        </div>
                        <div className="ml-auto text-xs bg-blue-700 px-2 py-1 rounded">{winner.date}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 text-center">
                  <p className="text-blue-100 mb-4">You could be our next winner!</p>
                  <div className="inline-block bg-white text-blue-600 px-6 py-3 rounded-full font-bold transform hover:scale-105 transition-transform cursor-pointer">
                    Book During 12 AM - 2 AM
                  </div>
                </div>
              </div>
            </div>

            {/* Decorative elements */}
            <div className="absolute -top-6 -right-6 w-12 h-12 bg-yellow-300 rounded-full opacity-70 animate-pulse"></div>
            <div className="absolute -bottom-4 -left-4 w-8 h-8 bg-orange-400 rounded-full opacity-70"></div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}


// "use client"

// import { useState, useEffect } from "react"
// import { motion } from "framer-motion"
// import { Clock, Gift, Calendar, Bell, Award } from "lucide-react"
// import { Button } from "../../components/ui/button"
// import { Card } from "../../components/ui/card"

// export default function LuckyDrawSection() {
//   const [hours, setHours] = useState(0)
//   const [minutes, setMinutes] = useState(0)
//   const [seconds, setSeconds] = useState(0)
//   const [isNightTime, setIsNightTime] = useState(false)

//   // Calculate time until next midnight lucky draw (12 AM - 2 AM)
//   useEffect(() => {
//     const calculateTimeUntilLuckyDraw = () => {
//       const now = new Date()
//       const currentHour = now.getHours()

//       // Check if we're currently in the lucky draw time (12 AM - 2 AM)
//       if (currentHour >= 0 && currentHour < 2) {
//         setIsNightTime(true)
//         // Calculate time remaining in the current lucky draw
//         const endTime = new Date(now)
//         endTime.setHours(2, 0, 0, 0)
//         const diff = endTime.getTime() - now.getTime()

//         setHours(Math.floor(diff / (1000 * 60 * 60)))
//         setMinutes(Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)))
//         setSeconds(Math.floor((diff % (1000 * 60)) / 1000))
//       } else {
//         setIsNightTime(false)
//         // Calculate time until next lucky draw
//         const nextDay = new Date(now)
//         if (currentHour >= 2) {
//           nextDay.setDate(nextDay.getDate() + 1)
//         }
//         nextDay.setHours(0, 0, 0, 0)
//         const diff = nextDay.getTime() - now.getTime()

//         setHours(Math.floor(diff / (1000 * 60 * 60)))
//         setMinutes(Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)))
//         setSeconds(Math.floor((diff % (1000 * 60)) / 1000))
//       }
//     }

//     calculateTimeUntilLuckyDraw()
//     const timer = setInterval(calculateTimeUntilLuckyDraw, 1000)
//     return () => clearInterval(timer)
//   }, [])

// //   const timeDigit = (value: number) => {
// //     return value < 10 ? `0${value}` : value
// //   }

//     const timeDigit = (value) => {
//     return value < 10 ? `0${value}` : `${value}`;
//     };

//   return (
//     <div className="relative">
//       {/* Background Elements */}
//       <div className="absolute top-0 right-0 w-64 h-64 bg-orange-100 rounded-full opacity-30 -mr-32 -mt-32 z-0"></div>
//       <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-100 rounded-full opacity-30 -ml-24 -mb-24 z-0"></div>

//       <div className="relative z-10">
//         <div className="text-center mb-12">
//           <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
//             <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Midnight Lucky Draw</h2>
//             <p className="text-lg text-gray-600 max-w-2xl mx-auto">
//               Book your flight between 12 AM and 2 AM for a chance to win a free ticket!
//             </p>
//           </motion.div>
//         </div>

//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
//           <motion.div
//             initial={{ opacity: 0, x: -50 }}
//             animate={{ opacity: 1, x: 0 }}
//             transition={{ duration: 0.5, delay: 0.2 }}
//           >
//             <Card className="overflow-hidden">
//               <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6 text-white">
//                 <div className="flex justify-between items-start">
//                   <h3 className="text-2xl font-bold">Midnight Special</h3>
//                   <Clock className="w-6 h-6" />
//                 </div>
//                 <p className="mt-2 text-orange-100">Every night from 12 AM to 2 AM</p>
//               </div>

//               <div className="p-6">
//                 <div className="mb-6">
//                   <div className="flex justify-center mb-4">
//                     {isNightTime ? (
//                       <div className="bg-green-100 text-green-700 px-4 py-2 rounded-full flex items-center">
//                         <span className="animate-pulse mr-2">●</span>
//                         Lucky Draw Active Now!
//                       </div>
//                     ) : (
//                       <div className="text-center">
//                         <p className="text-gray-600 mb-2">Next Lucky Draw Starts In:</p>
//                         <div className="flex justify-center gap-4">
//                           <div className="bg-orange-50 rounded-lg p-3 w-20 text-center">
//                             <div className="text-2xl font-bold text-orange-600">{timeDigit(hours)}</div>
//                             <div className="text-xs text-gray-500 mt-1">Hours</div>
//                           </div>
//                           <div className="bg-orange-50 rounded-lg p-3 w-20 text-center">
//                             <div className="text-2xl font-bold text-orange-600">{timeDigit(minutes)}</div>
//                             <div className="text-xs text-gray-500 mt-1">Minutes</div>
//                           </div>
//                           <div className="bg-orange-50 rounded-lg p-3 w-20 text-center">
//                             <div className="text-2xl font-bold text-orange-600">{timeDigit(seconds)}</div>
//                             <div className="text-xs text-gray-500 mt-1">Seconds</div>
//                           </div>
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 </div>

//                 <div className="space-y-4">
//                   <div className="flex items-start">
//                     <div className="bg-orange-100 p-2 rounded-full mr-4">
//                       <Gift className="w-5 h-5 text-orange-600" />
//                     </div>
//                     <div>
//                       <h4 className="font-semibold text-gray-900">Win a Free Flight Ticket</h4>
//                       <p className="text-gray-600 text-sm">
//                         Every booking made during the lucky draw hours automatically enters the contest.
//                       </p>
//                     </div>
//                   </div>

//                   <div className="flex items-start">
//                     <div className="bg-orange-100 p-2 rounded-full mr-4">
//                       <Calendar className="w-5 h-5 text-orange-600" />
//                     </div>
//                     <div>
//                       <h4 className="font-semibold text-gray-900">Daily Winners</h4>
//                       <p className="text-gray-600 text-sm">
//                         Winners are announced every day at 3 PM. Check your email for results.
//                       </p>
//                     </div>
//                   </div>

//                   <div className="flex items-start">
//                     <div className="bg-orange-100 p-2 rounded-full mr-4">
//                       <Bell className="w-5 h-5 text-orange-600" />
//                     </div>
//                     <div>
//                       <h4 className="font-semibold text-gray-900">Get Notified</h4>
//                       <p className="text-gray-600 text-sm">
//                         Set a reminder to book during the lucky draw hours and increase your chances.
//                       </p>
//                     </div>
//                   </div>
//                 </div>

//                 <div className="mt-6 flex flex-col sm:flex-row gap-3">
//                   <Button className="bg-orange-500 hover:bg-orange-600 text-white">
//                     {isNightTime ? "Book Now" : "Set Reminder"}
//                   </Button>
//                   <Button variant="outline" className="border-orange-200 text-orange-600 hover:bg-orange-50">
//                     View Past Winners
//                   </Button>
//                 </div>
//               </div>
//             </Card>
//           </motion.div>

//           <motion.div
//             initial={{ opacity: 0, x: 50 }}
//             animate={{ opacity: 1, x: 0 }}
//             transition={{ duration: 0.5, delay: 0.4 }}
//             className="relative"
//           >
//             <div className="relative bg-blue-600 rounded-2xl overflow-hidden shadow-xl">
//               <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500 rounded-full -mr-16 -mt-16"></div>
//               <div className="absolute bottom-0 left-0 w-24 h-24 bg-blue-500 rounded-full -ml-12 -mb-12"></div>

//               <div className="relative p-8 text-white">
//                 <div className="flex justify-between items-start mb-6">
//                   <div>
//                     <h3 className="text-2xl font-bold mb-2">Recent Winners</h3>
//                     <p className="text-blue-100">See who got lucky in our midnight draws</p>
//                   </div>
//                   <Award className="w-10 h-10 text-yellow-300" />
//                 </div>

//                 <div className="space-y-4">
//                   {[
//                     { name: "Rahul Sharma", destination: "Mumbai to Delhi", date: "Yesterday" },
//                     { name: "Priya Patel", destination: "Bangalore to Goa", date: "2 days ago" },
//                     { name: "Amit Singh", destination: "Delhi to Jaipur", date: "3 days ago" },
//                   ].map((winner, index) => (
//                     <div key={index} className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
//                       <div className="flex items-center">
//                         <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold mr-3">
//                           {winner.name.charAt(0)}
//                         </div>
//                         <div>
//                           <h4 className="font-semibold">{winner.name}</h4>
//                           <p className="text-sm text-blue-100">{winner.destination}</p>
//                         </div>
//                         <div className="ml-auto text-xs bg-blue-700 px-2 py-1 rounded">{winner.date}</div>
//                       </div>
//                     </div>
//                   ))}
//                 </div>

//                 <div className="mt-6 text-center">
//                   <p className="text-blue-100 mb-4">You could be our next winner!</p>
//                   <div className="inline-block bg-white text-blue-600 px-6 py-3 rounded-full font-bold transform hover:scale-105 transition-transform cursor-pointer">
//                     Book During 12 AM - 2 AM
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Decorative elements */}
//             <div className="absolute -top-6 -right-6 w-12 h-12 bg-yellow-300 rounded-full opacity-70 animate-pulse"></div>
//             <div className="absolute -bottom-4 -left-4 w-8 h-8 bg-orange-400 rounded-full opacity-70"></div>
//           </motion.div>
//         </div>
//       </div>
//     </div>
//   )
// }
