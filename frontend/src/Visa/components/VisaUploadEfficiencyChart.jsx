// src/components/UploadEfficiency.jsx
import React, { useState, useEffect } from 'react';
import { useInView } from 'react-intersection-observer';

const CircularProgress = ({ percentage, color, label, description, timeRange }) => {
  const [count, setCount] = useState(0);
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.5,
  });

  // Animation constants
  const circleRadius = 15.9155; // Radius of the circle path
  const circumference = 2 * Math.PI * circleRadius;
  
  useEffect(() => {
    if (inView) {
      const duration = 2000; // Animation duration in ms
      const end = percentage;
      const incrementTime = duration / end;

      const timer = setInterval(() => {
        setCount(prevCount => {
          if (prevCount >= end) {
            clearInterval(timer);
            return end;
          }
          return prevCount + 1;
        });
      }, incrementTime);

      return () => clearInterval(timer);
    } else {
      setCount(0);
    }
  }, [inView, percentage]);

  const strokeColor = {
    'green': 'text-green-500 stroke-green-500',
    'orange': 'text-orange-400 stroke-orange-400',
  }[color];

  const fillColor = {
    'green': 'fill-green-500',
    'orange': 'fill-orange-400',
  }[color];

  const textColor = {
    'green': 'text-green-600',
    'orange': 'text-orange-500',
  }[color];

  const lightBgColor = {
    'green': 'bg-green-100',
    'orange': 'bg-orange-100',
  }[color];

  // Calculate the stroke dash offset based on the current count
  const strokeDashoffset = circumference - (count / 100) * circumference;

  // Calculate position of the moving fill element
  const angle = (count / 100) * 360 - 90; // -90 to start from the top
  const radians = (angle * Math.PI) / 180;
  const x = 18 + (circleRadius - 1.5) * Math.cos(radians);
  const y = 18 + (circleRadius - 1.5) * Math.sin(radians);

  return (
    <div 
      ref={ref}
      className="flex flex-col items-center justify-center bg-gray-50 p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
    >
      <div className="relative w-36 h-36 mb-4">
        {/* SVG for circular progress */}
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
          {/* Background circle */}
          <circle
            className="text-gray-200"
            cx="18"
            cy="18"
            r={circleRadius}
            fill="none"
            strokeWidth="3"
            stroke="currentColor"
          />
          
          {/* Animated progress circle - this is our progress bar */}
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
              transition: 'stroke-dashoffset 50ms ease-out'
            }}
          />
          
        </svg>
        
        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <span className={`text-3xl font-bold ${textColor} transition-all duration-1000`}>
            {count}%
          </span>
        </div>
      </div>
      
      <div className={`${lightBgColor} px-4 py-2 rounded-full mb-3`}>
        <p className={`text-sm font-semibold ${textColor}`}>
          {label}
        </p>
      </div>
      
      <p className="mt-1 text-center text-sm text-gray-600 font-medium">
        {description}
      </p>
      
      {timeRange && (
        <div className="mt-3 flex items-center text-sm text-gray-600">
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
          <span><strong>Time to Upload:</strong> {timeRange}</span>
        </div>
      )}
    </div>
  );
};

const UploadEfficiency = () => {
  return (
    <div className="bg-gray-50 p-8 rounded-xl  mb-8 ">
      <h2 className="text-2xl font-bold mb-8 text-gray-800 flex items-center">
        <svg className="w-6 h-6 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
        Visa Documents Upload Efficiency
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">

        {/* Ease of Applying */}
        <CircularProgress 
          percentage={80}
          color="green"
          label="Easy"
          description="14,112 users found uploading documents very easy"
        />

        {/* Upload Difficulty Meter */}
        <CircularProgress 
          percentage={20}
          color="orange"
          label="Moderate"
          description="Some users experienced minor difficulties"
        />
      
      </div>

      <div className="mt-8 pt-6 border-t border-gray-200">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-700 flex items-center">
              <svg className="w-5 h-5 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
              </svg>
              Tips for Faster Uploads
            </h3>
            <ul className="mt-3 text-sm text-gray-600 space-y-2">
              <li className="flex items-center p-2 rounded-lg ">
                <span className="text-green-500 mr-2 flex-shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                </span>
                <span>Have all documents ready in PDF or JPEG format</span>
              </li>
              <li className="flex items-center p-2 rounded-lg ">
                <span className="text-green-500 mr-2 flex-shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                </span>
                <span>Ensure files are under 5MB each</span>
              </li>
              <li className="flex items-center p-2 rounded-lg ">
                <span className="text-green-500 mr-2 flex-shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                </span>
                <span>Use clear, well-lit scans of documents</span>
              </li>
            </ul>
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default UploadEfficiency;