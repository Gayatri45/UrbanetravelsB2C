"use client"

import { Plane, UserCheck, Armchair, ShoppingBag, Clock, CheckCircle2, Eye } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

function BookingProgress({ currentStep, totalSteps }) {
  const getProgressGradient = (currentStep, steps) => {
    const colorMap = {
        'bg-blue-500': '#3b82f6',
        'bg-emerald-500': '#10b981',
        'bg-purple-500': '#8b5cf6',
        'bg-orange-500': '#f97316'
    };
      
    if (currentStep <= 1) return colorMap[steps[0].color];
    if (currentStep >= steps.length) return colorMap[steps[steps.length - 1].color];
      
    const prevColor = colorMap[steps[currentStep - 2].color];
    const nextColor = colorMap[steps[currentStep - 1].color];
      
      return `linear-gradient(to right, ${prevColor}, ${nextColor})`;
    };
  const steps = [
    {
      number: 1,
      label: "Flight Details",
      icon: <Plane className="w-5 h-5" />,
      description: "Select and review your flight details before proceeding.",
      color: "bg-blue-500",
      lightColor: "bg-blue-100",
      borderColor: "border-blue-500",
      textColor: "text-blue-700",
    },
    {
      number: 2,
      label: "Traveler Information",
      icon: <UserCheck className="w-5 h-5" />,
      description: "Enter passenger information exactly as it appears on ID documents.",
      color: "bg-emerald-500",
      lightColor: "bg-emerald-100",
      borderColor: "border-emerald-500",
      textColor: "text-emerald-700",
    },
    {
      number: 3,
      label: "Seat Selection",
      icon: <Armchair className="w-5 h-5" />,
      description: "Choose your preferred seats for a comfortable journey.",
      color: "bg-purple-500",
      lightColor: "bg-purple-100",
      borderColor: "border-purple-500",
      textColor: "text-purple-700",
    },
    {
      number: 4,
      label: "Add-ons & Extras",
      icon: <ShoppingBag className="w-5 h-5" />,
      description: "Enhance your travel experience with additional services.",
      color: "bg-orange-500",
      lightColor: "bg-orange-100",
      borderColor: "border-orange-500",
      textColor: "text-orange-700",
    },
    {
      number: 5,
      label: "Review",
      icon: <Eye className="w-5 h-5" />,
      description: "Review the services.",
      color: "bg-yellow-500",
      lightColor: "bg-yellow-100",
      borderColor: "border-yellow-500",
      textColor: "text-yellow-700",
    },
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const stepVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.3,
      },
    },
  }

  return (
    <motion.div 
      className="mb-12 mx-2"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Desktop Progress */}
      <div className="hidden md:block">
        <div className="relative mb-10">
          {/* Progress line background */}
          <div className="absolute top-7 left-0 right-0 h-2 bg-gray-100 rounded-full z-0"></div>

            {/* Progress filled line */}
            <motion.div
              className={`absolute top-7 left-0 h-2 rounded-full z-10`}
              style={{
                width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`
              }}
              initial={{ width: 0 }}
              animate={{ 
                width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`,
                background: getProgressGradient(currentStep, steps)
              }}
              transition={{ duration: 0.6, ease: "easeInOut" }}
            />
          
          {/* Completed progress segments */}
        <div className="absolute top-7 left-0 right-0 h-2 z-10 flex">
          {steps.map((step, index) => {
            // Don't render for the last segment
            if (index === steps.length - 1) return null;
            
            const width = `${100 / (steps.length - 1)}%`;
            const isCompleted = currentStep > index + 1; // Changed from currentStep > step.number
            
            return (
            
              <motion.div
                key={step.number}
                className={`h-full ${isCompleted ? '' : 'bg-gray-100'}`}
                style={{ 
                  width, 
                  background: isCompleted ? `linear-gradient(to right, ${step.color.replace('bg-', '')}, ${steps[index + 1].color.replace('bg-', '')})` : '',
                }}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: isCompleted ? 1 : 0 }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
              />
            );
          })}
        </div>
          <div className="flex justify-between relative z-20">
            {steps.map((step, index) => (
              <motion.div
                key={step.number}
                className="flex flex-col items-center"
                variants={stepVariants}
              >
                {/* Step indicator */}
                <div className="relative mb-4">
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center relative 
                    ${currentStep > step.number 
                      ? `${step.color} text-white shadow-lg` 
                      : currentStep === step.number
                        ? `bg-white border-3 ${step.borderColor} text-gray-700 shadow-lg  ${step.lightColor} `
                        : `bg-white border ${step.borderColor} text-gray-400`
                    } transition-all duration-300`}
                  >
                    <AnimatePresence mode="wait">
                      {currentStep > step.number ? (
                        <motion.div
                          key="check"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                          className="text-white"
                        >
                          <CheckCircle2 className="w-7 h-7" />
                        </motion.div>
                      ) : currentStep === step.number ? (
                        <motion.div
                          key="current"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                          className={`${step.color} rounded-full w-8 h-8 flex items-center justify-center shadow-inner`}
                        >
                          <Clock className="w-5 h-5 text-white" />
                        </motion.div>
                      ) : (
                        <motion.div
                          key="icon"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                          className={step.textColor}
                        >
                          {step.icon}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
                
                {/* Step label */}
                <div className="text-center px-2">
                  <div className={`text-sm font-semibold ${
                    currentStep > step.number 
                      ? step.textColor 
                      : currentStep === step.number 
                        ? step.textColor 
                        : "text-gray-400"
                  } transition-colors duration-300`}>
                    {step.label}
                  </div>
                  <div className={`text-xs mt-1.5 max-w-[140px] ${
                    currentStep === step.number ? "text-gray-600" : "text-gray-400 hidden"
                  }`}>
                    {currentStep === step.number && step.description}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Progress - Enhanced */}
      <div className="md:hidden space-y-5">
        <div className="flex justify-between items-center">
          <div className="text-sm font-semibold text-gray-800">
            Step {currentStep} of {totalSteps}
          </div>
          <div className="text-xs font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
            {Math.round((currentStep / totalSteps) * 100)}% complete
          </div>
        </div>
        
        <div className="relative h-3 bg-gray-100 rounded-full overflow-hidden shadow-inner">
          <motion.div
            className={`absolute top-0 left-0 h-full ${steps[currentStep - 1].color}`}
            initial={{ width: 0 }}
            animate={{ width: `${(currentStep / totalSteps) * 100}%` }}
            transition={{ duration: 0.6 }}
            style={{
              boxShadow: "0 0 8px rgba(0, 0, 0, 0.1)",
              background: `linear-gradient(to right, ${steps[0].color.replace('bg-', '')}, ${steps[currentStep - 1].color.replace('bg-', '')})`
            }}
          />
        </div>
        
        <div className="flex items-center gap-4 p-3 rounded-xl bg-white shadow-sm border border-gray-100">
          <div className={`w-12 h-12 rounded-full ${steps[currentStep - 1].color} flex items-center justify-center text-white shadow-md`}>
            {steps[currentStep - 1].icon}
          </div>
          <div>
            <div className="text-sm font-bold text-gray-800">
              {steps[currentStep - 1].label}
            </div>
            <div className="text-xs text-gray-600 mt-1">
              {steps[currentStep - 1].description}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default BookingProgress
