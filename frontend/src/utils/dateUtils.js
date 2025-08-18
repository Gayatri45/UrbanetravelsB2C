// import { format } from "date-fns";

// export const formatTime = (isoString) => {
//   return format(new Date(isoString), "hh:mm a");
// };
/**
 * Add days to a date
 * @param {Date} date - The date to add days to
 * @param {number} days - Number of days to add
 * @returns {Date} - New date with days added
 */
export function addDays(date, days) {
  if (!date) return null
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

/**
 * Format date to string
 * @param {Date} date - The date to format
 * @param {string} format - Format string (default: 'dd/MM/yyyy')
 * @returns {string} - Formatted date string
 */
export function formatDate(date, format = "dd/MM/yyyy") {
  if (!date) return ""

  const day = date.getDate().toString().padStart(2, "0")
  const month = (date.getMonth() + 1).toString().padStart(2, "0")
  const year = date.getFullYear()

  return format.replace("dd", day).replace("MM", month).replace("yyyy", year)
}

/**
 * Check if a date is in the past
 * @param {Date} date - The date to check
 * @returns {boolean} - True if date is in the past
 */
export function isDateInPast(date) {
  if (!date) return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return date < today
}

/**
 * Get date range array between two dates
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @returns {Date[]} - Array of dates
 */
export function getDateRange(startDate, endDate) {
  if (!startDate || !endDate) return []

  const dates = []
  const currentDate = new Date(startDate)

  while (currentDate <= endDate) {
    dates.push(new Date(currentDate))
    currentDate.setDate(currentDate.getDate() + 1)
  }

  return dates
}
