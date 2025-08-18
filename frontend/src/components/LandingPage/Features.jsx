import React from "react";
import { 
  FaShieldAlt, 
  FaUserCog,
  FaServer,
  FaExpandAlt
} from "react-icons/fa";

export default ({
  cards = [
    {
      icon: <FaShieldAlt />,
      title: "Enterprise Security",
      description: "Military-grade encryption and compliance with industry standards.",
      url: "#"
    },
    {
      icon: <FaUserCog />,
      title: "Dedicated Support",
      description: "24/7 customer support with fast response times.",
      url: "#"
    },
    {
      icon: <FaServer />,
      title: "Custom Solutions",
      description: "Tailored implementations for your business needs.",
      url: "#"
    },
    {
      icon: <FaExpandAlt />,
      title: "Scalability",
      description: "Grows effortlessly with your business.",
      url: "#"
    }
  ],
  linkText = "Learn More",
  heading = "Our Core Features",
  subheading = "Features",
  description = "Explore what makes our solution different"
}) => {
  return (
    <div className=" py-16 px-4 sm:px-6 lg:px-8 ">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          {subheading && (
            <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider text-orange-700 uppercase bg-orange-100 rounded-full mb-4">
              {subheading}
            </span>
          )}
          {heading && (
            <h1 className="text-3xl font-bold text-gray-700 sm:text-4xl lg:text-5xl">
              Our Core <span className="text-orange-500">Features</span>
            </h1>
          )}
          {description && (
            <p className="mt-4 max-w-3xl mx-auto text-lg text-gray-600">
              {description}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {cards.map((card, i) => (
            <div 
              key={i}
              className="group relative bg-white rounded-xl overflow-hidden transition-all duration-300 hover:shadow-lg shadow-sm hover:shadow-orange-100/40 h-full flex flex-col border border-gray-100 hover:-trangray-y-1 hover:border-orange-200"
            >
              <div className="absolute inset-0  opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              
              <div className="p-6 flex flex-col items-center relative z-10">
                <div 
                  className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
                >
                  {React.cloneElement(card.icon, { className: "w-6 h-6 text-orange-600 group-hover:text-orange-700 transition-colors duration-300" })}
                </div>
                <h3 className="text-lg font-bold text-gray-900 text-center mb-3">
                  {card.title}
                </h3>
                <p className="text-gray-600 text-sm leading-snug text-center mb-4 line-clamp-3">
                  {card.description}
                </p>
              </div>
              <div className="px-6 pb-6 text-center relative z-10 mt-auto">
                <a 
                  href={card.url} 
                  className="inline-flex items-center text-xs font-semibold text-orange-600 hover:text-orange-800 transition-colors duration-200 group"
                >
                  <span className="mr-1">{linkText}</span>
                  <svg className="w-3 h-3 transition-transform duration-200 group-hover:trangray-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </a>
              </div>
              
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-400 to-orange-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};