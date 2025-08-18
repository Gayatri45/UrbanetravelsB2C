import React, { useState, useEffect, useRef } from "react";

export default () => {
  const statistics = [
    {
      key: "Flights",
      value: "192",
    },
    {
      key: "Hotels",
      value: "479",
    },
    {
      key: "Agents",
      value: "2,093",
    },
    {
      key: "Cabs",
      value: "10,347",
    }
  ];

  return (
    <div className="relative w-full overflow-hidden h-screen min-h-[600px] max-h-[1200px]">
      <div 
        className="absolute inset-0 w-full h-full"
        style={{
          backgroundImage: 'url("https://images.unsplash.com/photo-1698086034326-b6c9b254b5d2?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D")',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="absolute inset-0 bg-black opacity-60"></div>
      </div>
      
      <div className="relative h-full flex items-center justify-center px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-light tracking-wide text-white mb-6" style={{textShadow: '0 2px 4px rgba(0,0,0,0.3)'}}>
            Elevating Your <span className="text-orange-500 font-semibold">Travel Experience</span>
          </h2>
          <p className="max-w-3xl mx-auto text-lg sm:text-xl text-gray-200 font-light mb-12 leading-relaxed">
            We craft seamless journeys with meticulous attention to detail. 
            Our curated services ensure every moment of your trip is effortless 
            and memorable, from departure to return.
          </p>
          <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {statistics.map((statistic, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-2" style={{textShadow: '0 2px 4px rgba(0,0,0,0.3)'}}>
                  <CountUpNumber target={statistic.value} />
                </div>
                <div className="text-sm sm:text-base uppercase tracking-wider text-gray-300">
                  {statistic.key}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const CountUpNumber = ({ target, duration = 2000 }) => {
  const [count, setCount] = useState(0);
  const hasAnimatedRef = useRef(false); // Using ref to persist between renders
  const elementRef = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimatedRef.current) {
          hasAnimatedRef.current = true; // Mark as animated
          
          const numericTarget = parseInt(target.replace(/,/g, ''), 10);
          
          let start = 0;
          const increment = numericTarget / (duration / 16); 
          
          const timer = setInterval(() => {
            start += increment;
            setCount(Math.ceil(start));
            
            if (start >= numericTarget) {
              setCount(numericTarget);
              clearInterval(timer);
            }
          }, 16);

          return () => clearInterval(timer);
        }
      },
      {
        root: null,
        threshold: 0.7, 
      }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => {
      if (elementRef.current) {
        observer.unobserve(elementRef.current);
      }
    };
  }, [target, duration]); // Removed hasStarted from dependencies

  const formattedCount = target.includes(',') 
    ? count.toLocaleString() 
    : count.toString();

  return <span ref={elementRef}>{formattedCount}</span>;
};