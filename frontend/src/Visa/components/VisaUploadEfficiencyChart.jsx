"use client"

import { useState, useEffect } from "react"
import { useInView } from "react-intersection-observer"
import { motion } from "framer-motion"
import { CheckCircle, Clock, Zap, TrendingUp, Users, Award } from "lucide-react"

const CircularProgress = ({ percentage, color, label, description, timeRange, icon: Icon }) => {
  const [count, setCount] = useState(0)
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.5,
  })

  const circleRadius = 15.9155
  const circumference = 2 * Math.PI * circleRadius

  useEffect(() => {
    if (inView) {
      const duration = 2000
      const end = percentage
      const incrementTime = duration / end

      const timer = setInterval(() => {
        setCount((prevCount) => {
          if (prevCount >= end) {
            clearInterval(timer)
            return end
          }
          return prevCount + 1
        })
      }, incrementTime)

      return () => clearInterval(timer)
    } else {
      setCount(0)
    }
  }, [inView, percentage])

  const strokeColor = {
    green: "text-green-500 stroke-green-500",
    orange: "text-orange-500 stroke-orange-500",
    blue: "text-blue-500 stroke-blue-500",
  }[color]

  const fillColor = {
    green: "fill-green-500",
    orange: "fill-orange-500",
    blue: "fill-blue-500",
  }[color]

  const textColor = {
    green: "text-green-600",
    orange: "text-orange-600",
    blue: "text-blue-600",
  }[color]

  const lightBgColor = {
    green: "bg-green-100",
    orange: "bg-orange-100",
    blue: "bg-blue-100",
  }[color]

  const strokeDashoffset = circumference - (count / 100) * circumference

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      whileHover={{ y: -8, scale: 1.02 }}
      className="flex flex-col items-center justify-center bg-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 border border-orange-100"
    >
      <div className="relative w-40 h-40 mb-6">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
          <circle
            className="text-gray-200"
            cx="18"
            cy="18"
            r={circleRadius}
            fill="none"
            strokeWidth="3"
            stroke="currentColor"
          />

          <circle
            className={`${strokeColor} transition-all duration-300 ease-out`}
            cx="18"
            cy="18"
            r={circleRadius}
            fill="none"
            strokeWidth="3"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{
              transition: "stroke-dashoffset 50ms ease-out",
            }}
          />
        </svg>

        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <span className={`text-4xl font-bold ${textColor} transition-all duration-1000`}>{count}%</span>
          <div className={`${lightBgColor} p-2 rounded-full mt-2`}>
            <Icon className={`${textColor} w-5 h-5`} />
          </div>
        </div>
      </div>

      <div className={`${lightBgColor} px-6 py-3 rounded-full mb-4`}>
        <p className={`text-sm font-bold ${textColor}`}>{label}</p>
      </div>

      <p className="text-center text-sm text-gray-600 font-medium leading-relaxed max-w-xs">{description}</p>

      {timeRange && (
        <div className="mt-4 flex items-center text-sm text-gray-600 bg-gray-50 px-4 py-2 rounded-full">
          <Clock className="w-4 h-4 mr-2" />
          <span>
            <strong>Time to Upload:</strong> {timeRange}
          </span>
        </div>
      )}
    </motion.div>
  )
}

const UploadEfficiency = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="bg-gradient-to-br from-orange-50 via-white to-orange-50 p-8 rounded-2xl mb-8 border border-orange-100 shadow-xl"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="text-center mb-12"
      >
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-orange-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-800">Visa Documents Upload Efficiency</h2>
        </div>
        <p className="text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Our advanced document processing system ensures quick and secure uploads with high success rates
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto mb-12">
        <CircularProgress
          percentage={85}
          color="green"
          label="Easy Upload"
          description="Users found our document upload process intuitive and straightforward"
          icon={CheckCircle}
        />

        <CircularProgress
          percentage={92}
          color="orange"
          label="Success Rate"
          description="Documents successfully processed on first attempt with AI verification"
          icon={Award}
        />

        <CircularProgress
          percentage={78}
          color="blue"
          label="Speed Rating"
          description="Average upload completion time significantly faster than industry standard"
          timeRange="2-5 minutes"
          icon={Zap}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.6 }}
        className="bg-white rounded-2xl p-8 shadow-lg border border-orange-200"
      >
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2 mb-6">
              <Zap className="w-6 h-6 text-orange-500" />
              Tips for Faster Uploads
            </h3>
            <ul className="space-y-4">
              {[
                "Have all documents ready in PDF or JPEG format",
                "Ensure files are under 2MB each for optimal speed",
                "Use clear, well-lit scans of documents",
                "Check document quality before uploading",
                "Use a stable internet connection",
              ].map((tip, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1.0 + index * 0.1 }}
                  className="flex items-center gap-3 p-3 rounded-lg bg-green-50 border border-green-200"
                >
                  <CheckCircle className="text-green-500 w-5 h-5 flex-shrink-0" />
                  <span className="text-gray-700 font-medium">{tip}</span>
                </motion.li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2 mb-6">
              <Users className="w-6 h-6 text-blue-500" />
              User Feedback
            </h3>
            <div className="space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2 }}
                className="bg-blue-50 p-4 rounded-lg border border-blue-200"
              >
                <p className="text-gray-700 italic mb-2">
                  "The upload process was incredibly smooth. The AI verification gave me confidence that my documents
                  were processed correctly."
                </p>
                <p className="text-blue-600 font-semibold text-sm">- Sarah M., Tourist Visa Applicant</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.4 }}
                className="bg-orange-50 p-4 rounded-lg border border-orange-200"
              >
                <p className="text-gray-700 italic mb-2">
                  "I was able to upload all my family's documents in under 10 minutes. The interface is very
                  user-friendly."
                </p>
                <p className="text-orange-600 font-semibold text-sm">- Michael R., Family Visa Application</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.6 }}
                className="bg-green-50 p-4 rounded-lg border border-green-200"
              >
                <p className="text-gray-700 italic mb-2">
                  "The real-time feedback during upload helped me fix issues immediately. Great experience overall!"
                </p>
                <p className="text-green-600 font-semibold text-sm">- Priya K., Business Visa Applicant</p>
              </motion.div>
            </div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.8 }}
          className="mt-8 pt-6 border-t border-gray-200 text-center"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-3">
                <Clock className="w-8 h-8 text-orange-600" />
              </div>
              <h4 className="font-bold text-gray-800 mb-1">Average Upload Time</h4>
              <p className="text-2xl font-bold text-orange-600">3.2 min</p>
              <p className="text-sm text-gray-600">Per document set</p>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-3">
                <Users className="w-8 h-8 text-green-600" />
              </div>
              <h4 className="font-bold text-gray-800 mb-1">Satisfied Users</h4>
              <p className="text-2xl font-bold text-green-600">14,112+</p>
              <p className="text-sm text-gray-600">This month</p>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                <Award className="w-8 h-8 text-blue-600" />
              </div>
              <h4 className="font-bold text-gray-800 mb-1">Success Rate</h4>
              <p className="text-2xl font-bold text-blue-600">98.5%</p>
              <p className="text-sm text-gray-600">First-time approval</p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

export default UploadEfficiency
