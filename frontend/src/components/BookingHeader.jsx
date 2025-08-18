// "use client"

// import { Calendar, CheckCircle, Clock, Sparkles } from "lucide-react"
// import { motion } from "framer-motion"

// function BookingHeader() {
//   return (
//     <div className="relative overflow-hidden py-6">
//       {/* Multi-layer animated background */}
//       <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-indigo-700 to-purple-800" />
      
//       {/* Animated gradient overlay */}
//      <motion.div
//         className="absolute inset-0 opacity-50"
//         style={{
//           background: 'linear-gradient(45deg, #93c5fd, #c4b5fd, #67e8f9, #6ee7b7)',
//           backgroundSize: '400% 400%'
//         }}
//         animate={{
//           backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
//         }}
//         transition={{
//           duration: 8,
//           repeat: Infinity,
//           ease: "easeInOut"
//         }}
//       />

//       {/* Floating geometric shapes */}
//       <div className="absolute inset-0">
//         <motion.div
//           className="absolute w-20 h-20 border-2 border-white/20 rounded-full"
//           style={{ top: '10%', right: '15%' }}
//           animate={{
//             y: [0, -20, 0],
//             rotate: [0, 180, 360]
//           }}
//           transition={{
//             duration: 6,
//             repeat: Infinity,
//             ease: "easeInOut"
//           }}
//         />
//         <motion.div
//           className="absolute w-16 h-16 bg-white/10 rounded-lg"
//           style={{ bottom: '20%', left: '10%' }}
//           animate={{
//             x: [0, 20, 0],
//             rotate: [0, 45, 0]
//           }}
//           transition={{
//             duration: 4,
//             repeat: Infinity,
//             ease: "easeInOut"
//           }}
//         />
//         <motion.div
//           className="absolute w-12 h-12 border-2 border-white/15 rounded-full"
//           style={{ top: '60%', right: '25%' }}
//           animate={{
//             scale: [1, 1.2, 1],
//             opacity: [0.3, 0.6, 0.3]
//           }}
//           transition={{
//             duration: 3,
//             repeat: Infinity,
//             ease: "easeInOut"
//           }}
//         />
//       </div>

//       {/* Shimmer effect */}
//       {/* <motion.div
//         className="absolute inset-0"
//         style={{
//           background: 'linear-gradient(110deg, transparent 40%, rgba(255,255,255,0.2) 50%, transparent 60%)'
//         }}
//         animate={{
//           x: [-1000, 1000]
//         }}
//         transition={{
//           duration: 3,
//           repeat: Infinity,
//           ease: "linear"
//         }}
//       /> */}

//       <div className="relative container mx-auto px-4 z-10">
//         <motion.div
//           initial={{ opacity: 0, x: -30 }}
//           animate={{ opacity: 1, x: 0 }}
//           transition={{ duration: 0.7, ease: "easeOut" }}
//           className="flex items-center text-white"
//         >
//           <div className="flex items-center mr-6">
//             <motion.div
//               className="relative mr-4"
//               whileHover={{ scale: 1.1 }}
//               transition={{ type: "spring", stiffness: 300 }}
//             >
//              <div className="relative bg-white/10 backdrop-blur-sm rounded-full p-4 border border-white/20">
//                 <CheckCircle className="w-10 h-10 text-white drop-shadow-lg" />
//                 <motion.div
//                   className="absolute -top-2 -right-2"
//                   animate={{ rotate: [0, 10, -10, 0] }}
//                   transition={{ duration: 2, repeat: Infinity }}
//                 >
//                   <Sparkles className="w-6 h-6 text-yellow-300" />
//                 </motion.div>
//               </div>
//             </motion.div>
            
//             <div>
//               <motion.h1 
//                 className="text-2xl sm:text-3xl font-bold mb-1"
//                 initial={{ opacity: 0, y: 10 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 transition={{ delay: 0.2, duration: 0.6 }}
//               >
//                 Finalize Your Journey
//               </motion.h1>
//               <motion.p 
//                 className="text-white/90 text-sm sm:text-base"
//                 initial={{ opacity: 0, y: 10 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 transition={{ delay: 0.4, duration: 0.6 }}
//               >
//                 You're just a few steps away from confirming your trip
//               </motion.p>
//             </div>
//           </div>
//         </motion.div>
//       </div>
//     </div>
//   )
// }

// export default BookingHeader


"use client"

import { Calendar, CheckCircle, Clock, Sparkles } from "lucide-react"
import { motion } from "framer-motion"

function BookingHeader() {
  return (
    <div className="relative overflow-hidden py-6">
      {/* Static golden gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-yellow-400 via-orange-400 to-amber-500" />
      
      {/* Optional subtle overlay for depth */}
      <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/20 via-transparent to-orange-500/20" />

      {/* Floating geometric shapes */}
      <div className="absolute inset-0">
        <motion.div
          className="absolute w-20 h-20 border-2 border-white/30 rounded-full"
          style={{ top: '10%', right: '15%' }}
          animate={{
            y: [0, -20, 0],
            rotate: [0, 180, 360]
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute w-16 h-16 bg-white/30 rounded-lg"
          style={{ bottom: '20%', left: '10%' }}
          animate={{
            x: [0, 20, 0],
            rotate: [0, 45, 0]
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute w-12 h-12 border-2 border-white/30 rounded-full"
          style={{ top: '60%', right: '25%' }}
          animate={{
            y: [0, -15, 0],
            opacity: [0.8, 0.6, 0.8]
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </div>

      <div className="relative container mx-auto px-4 z-10">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="flex items-center text-white"
        >
          <div className="flex items-center mr-6">
            <motion.div
              className="relative mr-4"
              whileHover={{ scale: 1.1 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
             <div className="relative bg-white/10 backdrop-blur-sm rounded-full p-4 border border-white/20">
                <CheckCircle className="w-10 h-10 text-white drop-shadow-lg" />
                <motion.div
                  className="absolute -top-2 -right-2"
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Sparkles className="w-6 h-6 text-yellow-300" />
                </motion.div>
              </div>
            </motion.div>
            
            <div>
              <motion.h1 
                className="text-2xl sm:text-3xl font-bold mb-1"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
              >
                Finalize Your Journey
              </motion.h1>
              <motion.p 
                className="text-white/90 text-sm sm:text-base"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
              >
                You're just a few steps away from confirming your trip
              </motion.p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default BookingHeader

// import { Plane } from "lucide-react"

// function BookingHeader() {
//   return (
//     <div className="px-4 py-8 bg-gradient-to-r from-orange-600 via-orange-500 to-orange-400 shadow-lg">
//       <div className="container mx-auto">
//         <div className="flex items-center justify-between">
//           <div className="text-white">
//             <div className="flex items-center mb-2">
//               <Plane className="w-6 h-6 mr-2 transform rotate-45" />
//               <h1 className="text-3xl font-bold">Complete Your Booking</h1>
//             </div>
//             <p className="mt-1 opacity-90">You're just a few steps away from confirming your trip</p>
//           </div>

//           <div className="hidden md:block">
//             <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg px-4 py-2 text-white">
//               <div className="text-sm">Booking Reference</div>
//               <div className="text-xl font-bold">AIR-25489</div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }

// export default BookingHeader
