import { IndianRupee, LocateIcon, Star } from "lucide-react";
import React, { useState } from "react";
import { FiChevronLeft, FiChevronRight, FiStar } from "react-icons/fi";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css"; 
import "slick-carousel/slick/slick-theme.css"; 

export default () => {
  const [sliderRef, setSliderRef] = useState(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  
  const sliderSettings = {
    arrows: false,
    slidesToShow: 3,
    slidesToScroll: 1,
    infinite: true,
    speed: 500,
    beforeChange: (current, next) => setCurrentSlide(next),
    responsive: [
      {
        breakpoint: 1280,
        settings: {
          slidesToShow: 3,
        }
      },
      {
        breakpoint: 930,
        settings: {
          slidesToShow: 2,
        }
      },
      {
        breakpoint: 600,
        settings: {
          slidesToShow: 1,
        }
      },
    ]
  };

  const cards = [
    {
      imageSrc: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=crop&h=1024&w=768&q=80",
      title: "Wyatt Residency",
      description: "A minimalist retreat with premium amenities and breathtaking views of the historic city center.",
      locationText: "Rome, Italy",
      pricingText: "INR 3000/Day",
      rating: "4.8",
      badge: "Popular"
    },
    {
      imageSrc: "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=crop&h=1024&w=768&q=80",
      title: "Soho Paradise",
      description: "Contemporary luxury meets Mediterranean charm in this beachfront property with private pools.",
      locationText: "Ibiza, Spain",
      pricingText: "INR 3500/Day",
      rating: 4.9,
      badge: "Luxury"
    },
    {
      imageSrc: "https://images.unsplash.com/photo-1549294413-26f195200c16?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=crop&h=1024&w=768&q=80",
      title: "Hotel Baja",
      description: "Urban sophistication with tech-forward features in the heart of Silicon Valley's innovation district.",
      locationText: "Palo Alto, CA",
      pricingText: "INR 3000/Day",
      rating: "5.0",
      badge: "Trending"
    },
    {
      imageSrc: "https://images.unsplash.com/photo-1571770095004-6b61b1cf308a?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=crop&h=1024&w=768&q=80",
      title: "Hudak Homes",
      description: "Desert modern architecture with panoramic views and sustainable design elements throughout.",
      locationText: "Arizona, RAK",
      pricingText: "INR 4000/Day",
      rating: 4.5,
      badge: "Eco"
    },
  ]

  return (
    <div className="relative py-12">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col items-center sm:items-stretch sm:flex-row justify-between">
          <div className="text-gray-700 text-xl sm:text-3xl md:text-4xl font-semibold">
            Popular <span className="text-orange-500">Hotels</span>
          </div>
          <div className="flex items-center gap-4 mt-4 sm:mt-0">
            <button 
              onClick={sliderRef?.slickPrev}
              className="rounded-full p-3 bg-white text-orange-600 hover:bg-orange-100 transition-all duration-300 focus:outline-none shadow-md hover:shadow-lg border border-orange-200 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <FiChevronLeft className="w-5 h-5"/>
            </button>
            <button 
              onClick={sliderRef?.slickNext}
              className="rounded-full p-3 bg-white text-orange-600 hover:bg-orange-100 transition-all duration-300 focus:outline-none shadow-md hover:shadow-lg border border-orange-200 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <FiChevronRight className="w-5 h-5"/>
            </button>
          </div>
        </div>
        <div className="mt-8">
          <Slider 
            ref={setSliderRef} 
            {...sliderSettings}
          >
            {cards.map((card, index) => (
              <div key={index} className="px-2">
                <div className="h-full flex flex-col bg-white rounded-xl overflow-hidden border border-orange-100 shadow-md hover:shadow-lg transition-all duration-300 transform hover:-trangray-y-1">
                  <div 
                    className="w-full h-48 bg-cover bg-center relative overflow-hidden rounded-t-xl" 
                    style={{ backgroundImage: `url("${card.imageSrc}")` }}
                  >
                    <div className="absolute top-3 right-3 bg-orange-500/90 backdrop-blur px-2 py-1 rounded-full text-xs font-semibold text-white shadow-sm">
                      {card.badge}
                    </div>
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <div className="flex justify-between items-center">
                      <h5 className="text-lg font-bold text-gray-800 truncate">{card.title}</h5>
                      <div className="flex items-center">
                        <Star className="w-3 h-3 text-amber-400 fill-current"/>
                        <span className="ml-1 text-xs font-semibold text-gray-700">{card.rating}</span>
                      </div>
                    </div>
                    <p className="text-gray-800/80 my-3 text-sm leading-snug">{card.description}</p>
                    <div className="flex justify-between mt-auto pt-3 border-t border-orange-100">
                      <div className="flex items-center">
                        <div className="inline-flex items-center justify-center rounded-lg p-1 bg-gray-100 text-orange-600">
                          <LocateIcon className="w-3 h-3"/>
                        </div>
                        <span className="ml-1 text-xs font-medium text-gray-700 truncate max-w-[80px]">{card.locationText}</span>
                      </div>
                      <div className="flex items-center">
                        <div className="inline-flex items-center justify-center rounded-lg p-1 bg-orange-100 text-gray-600">
                          <IndianRupee className="w-3 h-3"/>
                        </div>
                        <span className="ml-1 text-xs font-medium text-gray-700 truncate max-w-[80px]">{card.pricingText}</span>
                      </div>
                    </div>
                  </div>
                  <button className="mt-3 mx-4 mb-4 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-medium py-2 px-4 rounded-lg transition-all duration-300 shadow-sm hover:shadow-md text-sm cursor-pointer">
                    Book Now
                  </button>
                </div>
              </div>
            ))}
          </Slider>
        </div>
      </div>
    </div>
  );
};