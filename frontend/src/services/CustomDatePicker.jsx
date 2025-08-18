// import React from "react";
// import DatePicker from "react-datepicker";
// import "react-datepicker/dist/react-datepicker.css";
// import { Calendar } from "lucide-react";

// const CustomDateInput = React.forwardRef(({ value, onClick }, ref) => {
//   return (
//   <div className="relative w-full">
//     <input
//       type="text"
//       ref={ref}
//       value={value.toUpperCase() || ""}
//       onClick={onClick}
//       readOnly
//       className="w-full pl-4 pr-20 py-3 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 hover:border-amber-400 transition duration-200 bg-white text-sm sm:text-base shadow-sm cursor-pointer"
//       placeholder="Select Date"
//     />
//     <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
//       <Calendar className="h-5 w-5 text-amber-500" />
//     </span>
//   </div>
// )});

// export default function CustomDatePicker({ selectedDate, onChange, required, minDate, placeholderText }) {
//   const formatDate = (date, shortYear = true) => {
//     if (!date) return "";
//     try {
//       const day = String(date.getDate()).padStart(2, "0");
//       const month = date.toLocaleString("en-US", { month: "short" }).toUpperCase();
//       console.log(month)
//       const year = shortYear ? String(date.getFullYear()).slice(-2) : date.getFullYear();
//       return `${day}${month}${year}`;
//     } catch (error) {
//       console.error("Error formatting date:", error);
//       return "";
//     }
//   };

//   const handleDateChange = (date) => {
//     console.log("Selected date (raw):", date); // Debug raw date
//     if (onChange && date) {
//       const formattedDate = formatDate(date, true);
//       console.log("Formatted date:", formattedDate); // Debug formatted date
//       onChange(formattedDate);
//     } else {
//       onChange("");
//     }
//   };

//   // Custom header to ensure month/year dropdowns are triggered on click
//   const CustomHeader = ({ date, changeYear, changeMonth, decreaseMonth, increaseMonth, prevMonthButtonDisabled, nextMonthButtonDisabled }) => (
//     <div className="flex justify-between items-center p-2 bg-orange-100 rounded-t-lg">
//       <button
//         onClick={decreaseMonth}
//         disabled={prevMonthButtonDisabled}
//         className="text-amber-600 hover:text-amber-800 disabled:text-gray-300 p-1 rounded-full hover:bg-amber-200 transition"
//       >
//         &lt;
//       </button>
//       <div className="flex space-x-2">
//         <select
//           value={date.getFullYear()}
//           onChange={({ target: { value } }) => changeYear(value)}
//           className=" bg-orange-400 border border-gray-300 rounded p-1 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
//         >
//           {Array.from({ length: 60 }, (_, i) => new Date().getFullYear() - 50 + i).map((year) => (
//             <option key={year} value={year} style={{ height: "1.5rem", lineHeight: "1.5rem" }}>
//               {year}
//             </option>
//           ))}
//         </select>
//         <select
//           value={date.getMonth()}
//           onChange={({ target: { value } }) => changeMonth(value)}
//           className=" bg-orange-400 border border-gray-300 rounded p-1 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
//         >
//           {[
//             "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
//             "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"
//           ].map((month, index) => (
//             <option key={month} value={index}>
//               {month}
//             </option>
//           ))}
//         </select>
//       </div>
//       <button
//         onClick={increaseMonth}
//         disabled={nextMonthButtonDisabled}
//         className="text-amber-600 hover:text-amber-800 disabled:text-gray-300 p-1 rounded-full hover:bg-amber-200 transition"
//       >
//         &gt;
//       </button>
//     </div>
//   );

//   return (
//     <div className="w-full">    
//       <DatePicker
//         selected={selectedDate ? new Date(selectedDate) : null}
//         onChange={handleDateChange}
//         dateFormat="ddMMMyy"
//         minDate={minDate}
//         customInput={<CustomDateInput />}
//         popperClassName="z-50"
//         calendarClassName="!border-amber-500 !rounded-lg !shadow-md"
//         required={required}
//         showPopperArrow={false}
//         renderCustomHeader={CustomHeader}
//         yearDropdownItemNumber={100}
//         scrollableYearDropdown
//         placeholderText={placeholderText || "Select Date (e.g., 10AUG27)"}
//         dayClassName={(date) =>
//           minDate && date < new Date(minDate) ? "text-gray-300 cursor-not-allowed" : undefined
//         }
//         onCalendarOpen={() => console.log("Calendar opened")} // Debug log
//         onCalendarClose={() => console.log("Calendar closed")} // Debug log
//         className="w-full"
//       />
//     </div>
//   );
// }


import React from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { Calendar } from "lucide-react";

const CustomDateInput = React.forwardRef(({ value, onClick }, ref) => {
  return (
    <div className="relative w-full">
      <input
        type="text"
        ref={ref}
        value={value ? value.toUpperCase() : ""}
        onClick={onClick}
        readOnly
        className="w-full pl-4 pr-20 py-3 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 hover:border-amber-400 transition duration-200 bg-white text-sm sm:text-base shadow-sm cursor-pointer"
        placeholder="Select Date"
      />
      <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
        <Calendar className="h-5 w-5 text-amber-500" />
      </span>
    </div>
  );
});

export default function CustomDatePicker({ selectedDate, onChange, required, isDOB, placeholderText }) {
  const formatDate = (date, shortYear = true) => {
    if (!date) return "";
    try {
      const day = String(date.getDate()).padStart(2, "0");
      const month = date.toLocaleString("en-US", { month: "short" }).toUpperCase();
      const year = shortYear ? String(date.getFullYear()).slice(-2) : date.getFullYear();
      return `${day}${month}${year}`;
    } catch (error) {
      console.error("Error formatting date:", error);
      return "";
    }
  };

  const handleDateChange = (date) => {
    console.log("Selected date (raw):", date); // Debug raw date
    if (onChange && date) {
      const formattedDate = formatDate(date, true);
      console.log("Formatted date:", formattedDate); // Debug formatted date
      onChange(formattedDate);
    } else {
      onChange("");
    }
  };

  // Parse selectedDate to a Date object
  const parsedSelectedDate = selectedDate
    ? new Date(selectedDate.includes(" ") ? selectedDate : `${selectedDate} 00:00:00`)
    : null;

  // Set maxDate for DOB (before today) and for expiry date (20 years from now)
  const today = new Date();
  const maxDateForExpiry = new Date();
  maxDateForExpiry.setFullYear(today.getFullYear() + 20); // Allow up to 20 years in the future for expiry
  const previousYear = today.getFullYear(); // Last year (2024 if today is 2025)

  const CustomHeader = ({ date, changeYear, changeMonth, decreaseMonth, increaseMonth, prevMonthButtonDisabled, nextMonthButtonDisabled }) => (
    <div className="flex justify-between items-center p-2 bg-orange-100 rounded-t-lg">
      <button
        onClick={decreaseMonth}
        disabled={prevMonthButtonDisabled}
        className="text-amber-600 hover:text-amber-800 disabled:text-gray-300 p-1 rounded-full hover:bg-amber-200 transition"
      >
        &lt;
      </button>
      <div className="flex space-x-2">
        <select
          value={date.getFullYear()}
          onChange={({ target: { value } }) => changeYear(value)}
          className="bg-orange-400 border border-gray-300 rounded p-1 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
        >
          {isDOB
            ? Array.from({ length: previousYear - 1900 + 1 }, (_, i) => 1900 + i).map((year) => (
                <option key={year} value={year} style={{ height: "1.5rem", lineHeight: "1.5rem" }}>
                  {year}
                </option>
              ))
            : Array.from({ length: 21 }, (_, i) => today.getFullYear() + i).map((year) => (
                <option key={year} value={year} style={{ height: "1.5rem", lineHeight: "1.5rem" }}>
                  {year}
                </option>
              ))}
        </select>
        <select
          value={date.getMonth()}
          onChange={({ target: { value } }) => changeMonth(value)}
          className="bg-orange-400 border border-gray-300 rounded p-1 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
        >
          {["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"].map((month, index) => (
            <option key={month} value={index}>
              {month}
            </option>
          ))}
        </select>
      </div>
      <button
        onClick={increaseMonth}
        disabled={nextMonthButtonDisabled}
        className="text-amber-600 hover:text-amber-800 disabled:text-gray-300 p-1 rounded-full hover:bg-amber-200 transition"
      >
        &gt;
      </button>
    </div>
  );

  return (
    <div className="w-full">
      <DatePicker
        selected={parsedSelectedDate && !isNaN(parsedSelectedDate) ? parsedSelectedDate : null}
        onChange={handleDateChange}
        dateFormat="ddMMMyy"
        minDate={isDOB ? new Date("1900-01-01") : today} // DOB: min 1900, Expiry: min today
        maxDate={isDOB ? today : maxDateForExpiry} // DOB: max today, Expiry: max 20 years from now
        customInput={<CustomDateInput />}
        popperClassName="z-50"
        calendarClassName="!border-amber-500 !rounded-lg !shadow-md"
        required={required}
        showPopperArrow={false}
        renderCustomHeader={CustomHeader}
        yearDropdownItemNumber={isDOB ? previousYear - 1900 + 1 : 21} // DOB: 1900 to 2024, Expiry: 2025 to 2045
        scrollableYearDropdown
        placeholderText={placeholderText || "Select Date (e.g., 10AUG27)"}
        dayClassName={(date) =>
          (isDOB && date > today) || (!isDOB && date < today) ? "text-gray-300 cursor-not-allowed" : undefined
        }
        onCalendarOpen={() => console.log("Calendar opened")}
        onCalendarClose={() => console.log("Calendar closed")}
        className="w-full"
      />
    </div>
  );
}