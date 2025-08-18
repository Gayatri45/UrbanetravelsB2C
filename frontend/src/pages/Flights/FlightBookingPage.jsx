import FlightSearchForm from "../../components/AgentFlights/flight-search-form"
import PromotionSection from "../../components/AgentFlights/promotion-section"
import LuckyDrawSection from "../../components/AgentFlights/lucky-draw-section"
import FareGuaranteeSection from "../../components/AgentFlights/fare-guarantee-section"
import PopularDestinations from "../../components/AgentFlights/popular-destinations"
import BackgroundAnimation from "../../components/AgentFlights/background-animation"

export default function FlightBookingPage() {
  return (    
    <div className="min-h-screen bg-gray-50 mt-24">
      {/* Hero Section with Flight Search */}
       <section className="relative bg-gradient-to-r from-yellow-600 to-yellow-500 pt-24 pb-32 overflow-hidden min-h-screen">
        <BackgroundAnimation />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-5xl mx-auto -mt-6">
            <FlightSearchForm />
          </div>
        </div>
      </section>     
      {/* Promotions Grid */}
      <section className="py-16 container mx-auto px-4 -mt-8 relative z-20">
        <PromotionSection />
      </section>

      {/* Lucky Draw Section */}
      <section className="py-16 bg-gradient-to-r from-orange-50 to-orange-100">
        <div className="container mx-auto px-4">
          <LuckyDrawSection />
        </div>
      </section>

      {/* Fare Guarantee Section */}
      <section className="py-16 container mx-auto px-4">
        <FareGuaranteeSection />
      </section>

      {/* Popular Destinations */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <PopularDestinations />
        </div>
      </section>
    </div>
  )
}

 {/*       
          <div className="relative pt-24 pb-32 overflow-hidden h-screen">
            <BackgroundAnimation />
            <div className="container mx-auto px-4 relative z-10">
              <div className="max-w-5xl mx-auto -mt-6">
                <FlightSearchForm />
              </div>
            </div>
          </div> */}