import '../../FlightFilteration.css';
import BookingHome from '../../components/BookingHome';
import FlightFilterationFormSearch from '../../components/Flights/FlightFilterationFormSearch';
import Navbar from '../../components/Navbar';
import Footer from "../../components/Footer"

export default function FlightsFilteration() {
  return (
    <div className="min-h-screen flex flex-col filter">
      <Navbar />
      {/* <div className="min-h-screen bg-gray-50 mt-24"> */}
        {/* <BookingHome /> */}
        <section className="flights min-h-screen mt-24 bg-gray-50">
          <FlightFilterationFormSearch />
        </section>
      {/* </div> */}
       <Footer />
    </div>
  );
};