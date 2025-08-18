import { Star } from 'lucide-react'
import React from 'react'
import Marquee from "react-fast-marquee";

function Reviews() {
    const reviews = [
        {
          name: "Sarah Johnson",
          location: "New York, USA",
          review: "The service was exceptional! My trip to Paris was perfectly organized, and the recommendations for local attractions were spot on.",
          rating: 5,
          image: "https://images.unsplash.com/photo-1616776005756-4dca36124bf9?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
        },
        {
          name: "Michael Chen",
          location: "Toronto, Canada",
          review: "I booked a last-minute trip to Bali, and TravelEase made it so easy. Great customer service and competitive prices.",
          rating: 5,
          image: "https://images.unsplash.com/photo-1564564321837-a57b7070ac4f?q=80&w=2076&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
        },
        {
          name: "Emma Rodriguez",
          location: "London, UK",
          review: "Our family vacation to Greece was amazing thanks to the detailed itinerary and seamless booking process. Will definitely use again!",
          rating: 4,
          image: "https://images.unsplash.com/photo-1731055046084-1d9b1418b24e?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
        },
        // Add more reviews to make the marquee effect more noticeable
        {
          name: "David Wilson",
          location: "Sydney, Australia",
          review: "Fantastic experience from start to finish. The team went above and beyond to accommodate our special requests.",
          rating: 5,
          image: "https://images.unsplash.com/photo-1742518424556-839a9846adee?q=80&w=1964&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
        },
        {
          name: "Lisa Tanaka",
          location: "Tokyo, Japan",
          review: "The cultural tours were exceptionally well-organized. We learned so much about the local history and traditions.",
          rating: 5,
          image: "https://images.unsplash.com/photo-1718875888179-a7dc1efd6de2?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
        },
      ];

  return (
    <div>
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">What Our <span className='text-orange-500'>Travelers</span> Say</h2>
            <p className="text-gray-600 max-w-2xl mx-auto font-Montserrat">
              Read testimonials from our satisfied customers about their travel experiences
            </p>
          </div>
          
          <Marquee pauseOnHover gradient gradientColor="rgb(241 245 249)" gradientWidth={50}>
            <div className="flex space-x-8 py-4 pl-8">
              {reviews.map((review, index) => (
                <div 
                  key={index} 
                  className="bg-white rounded-xl p-6 shadow-md w-[350px] flex-shrink-0"
                >
                  <div className="flex items-center mb-4">
                    <div className="relative w-12 h-12 rounded-full overflow-hidden mr-4">
                      <img 
                        src={review.image || "/placeholder.svg"} 
                        alt={review.name} 
                        className="object-cover w-full h-full"
                      />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">{review.name}</h3>
                      <p className="text-sm text-gray-500 font-Montserrat">{review.location}</p>
                    </div>
                  </div>
                  <p className="text-gray-600 mb-4 font-Montserrat">"{review.review}"</p>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-5 w-5 ${i < review.rating ? "text-orange-500 fill-orange-500" : "text-gray-300"}`}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Marquee>
        </div>
      </section>

    </div>
  )
}

export default Reviews
