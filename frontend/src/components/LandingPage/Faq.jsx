import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const FAQComponent = ({
  heading = "Frequently Asked Questions",
  description = "Find answers to common questions about our services and policies. If you can't find what you're looking for, feel free to contact us.",
  faqs = null
}) => {
  const defaultFaqs = [
    {
      question: "Is lunch provided free of cost?",
      answer:
        "Yes, lunch is provided free of cost for members. For non-members, lunch is charged according to our menu. We have reasonable limits to ensure quality service for all guests."
    },
    {
      question: "Do you have 2 Bedroom suites?",
      answer:
        "Yes, we offer spacious 2-bedroom suites with premium amenities. Our suites feature separate living areas, modern furnishings, and spectacular views."
    },
    {
      question: "Are Wi-Fi costs included in the price?",
      answer:
        "Complimentary high-speed Wi-Fi is included for all guests throughout your stay. We offer premium bandwidth options for business needs."
    },
    {
      question: "Where can I reach you for support?",
      answer:
        "Our 24/7 support team is available via phone at +1 (555) 123-4567, email at support@example.com, or through the live chat on our website."
    },
    {
      question: "What is your cancellation policy?",
      answer:
        "Cancellations made 48 hours or more prior to arrival will receive a full refund. Late cancellations may incur a one-night charge."
    }
  ];

  if (!faqs || faqs.length === 0) faqs = defaultFaqs;

  const [activeQuestionIndex, setActiveQuestionIndex] = useState(null);

  const toggleQuestion = (questionIndex) => {
    if (activeQuestionIndex === questionIndex) {
      setActiveQuestionIndex(null);
    } else {
      setActiveQuestionIndex(questionIndex);
    }
  };

  return (
    <div className="relative bg-white  py-20">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-gray-700 tracking-tight">
            Frequently Asked <span className="text-orange-500 relative">
              Questions
              <svg className="absolute -bottom-2 left-0 w-full h-2 text-orange-300" viewBox="0 0 100 10" preserveAspectRatio="none">
                <path d="M0,0 Q50,10 100,0" fill="currentColor" />
              </svg>
            </span>
          </h2>
          {description && (
            <p className="mt-6 max-w-2xl text-gray-600 mx-auto text-lg leading-relaxed">
              {description}
            </p>
          )}
        </div>
        
        <div className="max-w-3xl mx-auto">
          {faqs.map((faq, index) => (
            <motion.div 
              key={index} 
              className="mb-6 bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100 hover:shadow-md transition-shadow duration-300"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <button
                onClick={() => toggleQuestion(index)}
                aria-expanded={activeQuestionIndex === index}
                className="w-full flex justify-between items-center text-left px-6 py-5 focus:outline-none transition-all duration-200"
              >
                <span className="text-lg font-medium text-gray-800 cursor-pointer">
                  {faq.question}
                </span>
                <div className={`ml-4 flex-shrink-0 w-8 h-8 rounded-full bg-orange-50 flex items-center justify-center transition-all duration-300 ${
                  activeQuestionIndex === index ? "bg-orange-100" : ""
                }`}>
                  <motion.svg 
                    className="w-5 h-5 text-orange-500 cursor-pointer" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                    animate={{ rotate: activeQuestionIndex === index ? 180 : 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                  >
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </motion.svg>
                </div>
              </button>
              
              <AnimatePresence>
                {activeQuestionIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                  >
                    <div className="px-6 pb-6 border-t border-gray-100 pt-4">
                      <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FAQComponent;