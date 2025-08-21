// "use client"

// import { useState, forwardRef } from "react"
// import DatePicker from "react-datepicker"
// import "react-datepicker/dist/react-datepicker.css"
// import { Calendar, ChevronLeft, ChevronRight } from "lucide-react"
// import "./datepicker-styles.css"

// const CustomHeader = ({ date, decreaseMonth, increaseMonth, prevMonthButtonDisabled, nextMonthButtonDisabled }) => {
//   const monthNames = [
//     "January",
//     "February",
//     "March",
//     "April",
//     "May",
//     "June",
//     "July",
//     "August",
//     "September",
//     "October",
//     "November",
//     "December",
//   ]

//   return (
//     <div className="custom-header">
//       <button
//         onClick={decreaseMonth}
//         disabled={prevMonthButtonDisabled}
//         className="month-nav-button"
//         aria-label="Previous Month"
//         type="button"
//       >
//         <ChevronLeft size={18} />
//       </button>
//       <div className="month-year">
//         <span className="month">{monthNames[date.getMonth()]}</span> {date.getFullYear()}
//       </div>
//       <button
//         onClick={increaseMonth}
//         disabled={nextMonthButtonDisabled}
//         className="month-nav-button"
//         aria-label="Next Month"
//         type="button"
//       >
//         <ChevronRight size={18} />
//       </button>
//     </div>
//   )
// }

// const CustomInput = forwardRef(({ value, onClick, placeholder, disabled, className}, ref) =>  (
//   <div className="relative w-full" onClick={onClick}>
//     <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//       <Calendar className={`h-5 w-5 ${disabled ? "text-gray-400" : "text-orange-500"}`} />
//     </span>
//     <input
//       type="text"
//       ref={ref}
//       value={value}
//       readOnly
//       disabled={disabled}
//       placeholder={placeholder}
//       className={className ? className : `w-full pl-10 pr-10 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 hover:border-orange-600 transition duration-200 bg-white text-sm sm:text-base shadow-sm ${
//         disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
//       }`}
//     />
//     <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
//       <ChevronRight className={`h-5 w-5 ${disabled ? "text-gray-400" : "text-orange-500"}`} />
//     </span>
//   </div>
// ) )

// CustomInput.displayName = "CustomInput"


// const CustomInputs = forwardRef(({ value, onClick, placeholder, disabled}, ref) =>  (
//   <div className="relative w-full" onClick={onClick}>
//     <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//       <Calendar className={`h-5 w-5 ${disabled ? "text-gray-400" : "text-orange-500"}`} />
//     </span>
//     <input
//       type="text"
//       ref={ref}
//       value={value}
//       readOnly
//       disabled={disabled}
//       placeholder={placeholder}
//       className={`w-full pl-10 pr-10 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 hover:border-orange-600 transition duration-200 bg-white text-sm sm:text-base shadow-sm ${
//         disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
//       }`}
//     />
//     <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
//       <ChevronRight className={`h-5 w-5 ${disabled ? "text-gray-400" : "text-orange-500"}`} />
//     </span>
//   </div>
// ) )

// CustomInputs.displayName = "CustomInputs"

// const EnhancedDatePicker = ({
//   selectedDate,
//   onChange,
//   minDate,
//   maxDate,
//   placeholderText = "Select date",
//   disabled = false,
//   monthsShown = 1,
//   className = ""
// }) => {
  
//   const [isOpen, setIsOpen] = useState(false)

//   const handleChange = (date, event) => {
//     // Prevent any form submission or event bubbling
//     if (event) {
//       event.preventDefault()
//       event.stopPropagation()
//     }
//     onChange(date, event)
//     setIsOpen(false)
//   }

//   const handleInputClick = (event) => {
//     if (event) {
//       event.preventDefault()
//       event.stopPropagation()
//     }
//     if (!disabled) {
//       setIsOpen(true)
//     }
//   }

//   const handleClickOutside = () => {
//     setIsOpen(false)
//   }

//   return (
//     <DatePicker
//       selected={selectedDate}
//       onChange={handleChange}
//       onInputClick={handleInputClick}
//       onClickOutside={handleClickOutside}
//       open={isOpen}
//       dateFormat="dd/MM/yyyy"
//       minDate={minDate || new Date()}
//       maxDate={maxDate}
//       customInput={<CustomInput placeholder={placeholderText} disabled={disabled} className={className}/>}
//       renderCustomHeader={CustomHeader}
//       popperClassName="custom-datepicker-popper"
//       calendarClassName="custom-calendar"
//       monthsShown={monthsShown}
//       disabled={disabled}
//       showPopperArrow={false}
//       formatWeekDay={(nameOfDay) => nameOfDay.substr(0, 2)}
//       fixedHeight
//       preventOpenOnFocus={true}
//       shouldCloseOnSelect={true}
//     />
//   )
// }

// const EnhancedDatePickers = ({
//   selectedDate,
//   onChange,
//   minDate,
//   maxDate,
//   placeholderText = "Select date",
//   disabled = false,
//   monthsShown = 1,
//   className = ""
// }) => {
  
//   const [isOpen, setIsOpen] = useState(false)

//   const handleChange = (date, event) => {
//     // Prevent any form submission or event bubbling
//     if (event) {
//       event.preventDefault()
//       event.stopPropagation()
//     }
//     onChange(date, event)
//     setIsOpen(false)
//   }

//   const handleInputClick = (event) => {
//     if (event) {
//       event.preventDefault()
//       event.stopPropagation()
//     }
//     if (!disabled) {
//       setIsOpen(true)
//     }
//   }

//   const handleClickOutside = () => {
//     setIsOpen(false)
//   }

//   return (
//     <DatePicker
//       selected={selectedDate}
//       onChange={handleChange}
//       onInputClick={handleInputClick}
//       onClickOutside={handleClickOutside}
//       open={isOpen}
//       dateFormat="dd/MM/yyyy"
//       minDate={minDate || new Date()}
//       maxDate={maxDate}
//       customInput={<CustomInputs placeholder={placeholderText} disabled={disabled}/>}
//       renderCustomHeader={CustomHeader}
//       popperClassName="custom-datepicker-popper"
//       calendarClassName="custom-calendar"
//       monthsShown={monthsShown}
//       disabled={disabled}
//       showPopperArrow={false}
//       formatWeekDay={(nameOfDay) => nameOfDay.substr(0, 2)}
//       fixedHeight
//       preventOpenOnFocus={true}
//       shouldCloseOnSelect={true}
//     />
//   )
// }

// export default {EnhancedDatePicker, EnhancedDatePickers}


"use client"

import { useState, forwardRef } from "react"
import DatePicker from "react-datepicker"
import "react-datepicker/dist/react-datepicker.css"
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react"
import "./datepicker-styles.css"

// Custom header for the datepicker
// const CustomHeader = ({ date, decreaseMonth, increaseMonth, prevMonthButtonDisabled, nextMonthButtonDisabled }) => {

//   console.log(date)
//   const monthNames = [
//     "January", "February", "March", "April", "May", "June",
//     "July", "August", "September", "October", "November", "December"
//   ]

//   return (
//     <div className="custom-header">
//       <button
//         onClick={decreaseMonth}
//         disabled={prevMonthButtonDisabled}
//         className="month-nav-button"
//         aria-label="Previous Month"
//         type="button"
//       >
//         <ChevronLeft size={18} />
//       </button>
//       <div className="month-year">
//         <span className="month">{monthNames[date.getMonth()]}</span> {date.getFullYear()}
//       </div>
//       <button
//         onClick={increaseMonth}
//         disabled={nextMonthButtonDisabled}
//         className="month-nav-button"
//         aria-label="Next Month"
//         type="button"
//       >
//         <ChevronRight size={18} />
//       </button>
//     </div>
//   )
// }

const CustomHeader = ({ date, decreaseMonth, increaseMonth, prevMonthButtonDisabled, nextMonthButtonDisabled }) => {
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ]

  const safeDate = date instanceof Date ? date : new Date(date)

  return (
    <div className="custom-header">
      <button
        onClick={decreaseMonth}
        disabled={prevMonthButtonDisabled}
        className="month-nav-button"
        aria-label="Previous Month"
        type="button"
      >
        <ChevronLeft size={18} />
      </button>
      <div className="month-year">
        <span className="month">{monthNames[safeDate.getMonth()]}</span> {safeDate.getFullYear()}
      </div>
      <button
        onClick={increaseMonth}
        disabled={nextMonthButtonDisabled}
        className="month-nav-button"
        aria-label="Next Month"
        type="button"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  )
}

// Two variants of CustomInput
const CustomInput = forwardRef(({ value, onClick, placeholder, disabled, className }, ref) => (
  <div className="relative w-full" onClick={onClick}>
    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
      <Calendar className={`h-5 w-5 ${disabled ? "text-gray-400" : "text-orange-500"}`} />
    </span>
    <input
      type="text"
      ref={ref}
      value={value}
      readOnly
      disabled={disabled}
      placeholder={placeholder}
      className={className || `w-full pl-10 pr-10 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 hover:border-orange-600 transition duration-200 bg-white text-sm sm:text-base shadow-sm ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
    />
    <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
      <ChevronRight className={`h-5 w-5 ${disabled ? "text-gray-400" : "text-orange-500"}`} />
    </span>
  </div>
))
CustomInput.displayName = "CustomInput"

const CustomInputs = forwardRef(({ value, onClick, placeholder, disabled }, ref) => (
  <div className="relative w-full" onClick={onClick}>
    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
      <Calendar className={`h-5 w-5 ${disabled ? "text-gray-400" : "text-orange-500"}`} />
    </span>
    <input
      type="text"
      ref={ref}
      value={value}
      readOnly
      disabled={disabled}
      placeholder={placeholder}
      className={`w-full pl-10 pr-10 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 hover:border-orange-600 transition duration-200 bg-white text-sm sm:text-base shadow-sm ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
    />
    <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
      <ChevronRight className={`h-5 w-5 ${disabled ? "text-gray-400" : "text-orange-500"}`} />
    </span>
  </div>
))
CustomInputs.displayName = "CustomInputs"

// Generic DatePicker component
const BaseDatePicker = ({
  selectedDate,
  onChange,
  minDate,
  maxDate,
  placeholderText = "Select date",
  disabled = false,
  monthsShown = 1,
  className = "",
  inputType = "single" // "single" or "multi"
}) => {
  const [isOpen, setIsOpen] = useState(false)

  const handleChange = (date, event) => {
    if (event) {
      event.preventDefault()
      event.stopPropagation()
    }
    onChange(date, event)
    setIsOpen(false)
  }

  const handleInputClick = (event) => {
    event?.preventDefault()
    event?.stopPropagation()
    if (!disabled) setIsOpen(true)
  }

  const handleClickOutside = () => {
    setIsOpen(false)
  }

  const inputComponent =
    inputType === "multi"
      ? <CustomInputs placeholder={placeholderText} disabled={disabled} />
      : <CustomInput placeholder={placeholderText} disabled={disabled} className={className} />

  return (
    <DatePicker
      selected={selectedDate}
      onChange={handleChange}
      onInputClick={handleInputClick}
      onClickOutside={handleClickOutside}
      open={isOpen}
      dateFormat="dd/MM/yyyy"
      minDate={minDate || new Date()}
      maxDate={maxDate}
      customInput={inputComponent}
      renderCustomHeader={CustomHeader}
      popperClassName="custom-datepicker-popper"
      calendarClassName="custom-calendar"
      monthsShown={monthsShown}
      disabled={disabled}
      showPopperArrow={false}
      formatWeekDay={(nameOfDay) => nameOfDay.substr(0, 2)}
      fixedHeight
      preventOpenOnFocus={true}
      shouldCloseOnSelect={true}
    />
  )
}

// Specific components
export const EnhancedDatePicker = (props) => (
  <BaseDatePicker {...props} inputType="single" />
)

export const EnhancedDatePickers = (props) => (
  <BaseDatePicker {...props} inputType="multi" />
)

export default {EnhancedDatePicker, EnhancedDatePickers}

