import { GiCommercialAirplane } from 'react-icons/gi';
import { MdOutlineAssuredWorkload } from 'react-icons/md';
import { LuBaggageClaim } from 'react-icons/lu';
import '../BookingHome.css';
import { Link } from 'react-router-dom';
import { FaRegHandshake } from 'react-icons/fa';

const BookingPage = () => {
  return (
    <div className="mt-24">
      {/* Rectangular Box with Categories */}
      <div className="categories-container p-2 rounded shadow-sm flex flex-wrap justify-between-center">
        <div className="category-item flex flex-col items-center">
          <Link to="/flights" className="text-decoration-none">
            <div className="category-box flex flex-col items-center justify-center bg-transparent">
              <GiCommercialAirplane className="text-3xl text-orange-400" />
              <p className="text-center text-sm paragraphFonts">Flights</p>
            </div>
          </Link>
        </div>
        <div className="category-item flex flex-col items-center">
          <Link to="/holidaypackage" className="text-decoration-none">
            <div className="category-box flex flex-col items-center justify-center">
              <LuBaggageClaim className="text-3xl text-orange-400" />
              <p className="text-center text-sm paragraphFonts">
                Holiday Packages
              </p>
            </div>
          </Link>
        </div>

        <div className="category-item flex flex-col items-center">
          <Link to="/travel-insurance" className="text-decoration-none">
            <div className="category-box flex flex-col items-center justify-center">
              <MdOutlineAssuredWorkload className="text-3xl text-orange-400" />
              <p className="text-center text-sm paragraphFonts">
                Travel Insurance
              </p>
            </div>
          </Link>
        </div>
        <div className="category-item flex flex-col items-center">
          <Link to="/meetandgreets" className="text-decoration-none">
            <div className="category-box flex flex-col items-center justify-center">
              <FaRegHandshake className="text-3xl text-orange-400" />
              <p className="text-center text-sm paragraphFonts">
                Meet and Greets
              </p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;
