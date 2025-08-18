import React from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { Calendar } from "lucide-react";

const CustomDateInput = React.forwardRef(({ value, onClick }, ref) => (
  <div className="relative w-full">
    {/* Left calendar icon */}
    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
      <Calendar className="h-5 w-5 text-orange-500" />
    </span>

    {/* Input Field */}
    <input
      type="text"
      ref={ref}
      value={value}
      onClick={onClick}
      readOnly
      className="w-full pl-10 pr-10 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 hover:border-orange-400 transition duration-200 bg-white text-sm sm:text-base shadow-sm cursor-pointer"
    />

    {/* Right calendar icon */}
    <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
      <Calendar className="h-5 w-5 text-orange-500" />
    </span>
  </div>
));

export default function DatePickerInput({ selectedDate, onChange, minDate }) {
  return (
    <DatePicker
      selected={selectedDate}
      onChange={onChange}
      dateFormat="dd/MM/yyyy"
      minDate={minDate || new Date()} // Disable past dates
      customInput={<CustomDateInput />}
      popperClassName="z-50"
      calendarClassName="!border-orange-500"
      required
      showPopperArrow={false}
      dayClassName={(date) =>
        date < new Date() ? "text-gray-300 cursor-not-allowed" : undefined
      }
    />
  );
}
