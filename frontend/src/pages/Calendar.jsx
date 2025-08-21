"use client"

import Breadcrumb from '../components/Breadcrumb';
import { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Plus, X, Trash2, Clock } from 'lucide-react';
import {EnhancedDatePicker} from '../components/AgentFlights/EnhancedDatePicker'; // Adjust path based on your project structure
import "react-datepicker/dist/react-datepicker.css";
import "../components/AgentFlights/datepicker-styles.css";

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [eventData, setEventData] = useState({
    startDate: '',
    endDate: '',
    eventName: '',
    notes: '',
    color: '#3B82F6', // Default blue color
  });
  const [events, setEvents] = useState([]);
  const [processedEvents, setProcessedEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [viewMode, setViewMode] = useState('month'); // 'month', 'week', 'day'

  const colorOptions = [
    { value: '#3B82F6', label: 'Blue' },
    { value: '#F97316', label: 'Orange' },
    { value: '#10B981', label: 'Emerald' },
    { value: '#EF4444', label: 'Red' },
    { value: '#8B5CF6', label: 'Purple' },
  ];

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  let days = [];
  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }

  for (let i = 1; i <= daysInMonth; i++) {
    days.push({ day: i, currentMonth: true });
  }

  while (days.length % 7 !== 0) {
    days.push(null);
  }

  const weeks = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  useEffect(() => {
    if (events.length === 0) {
      setProcessedEvents([]);
      return;
    }

    const currentMonthStart = new Date(year, month, 1);
    const currentMonthEnd = new Date(year, month + 1, 0);
    
    const relevantEvents = events.filter(event => {
      const eventStart = new Date(event.startDate);
      const eventEnd = new Date(event.endDate);
      return (eventEnd >= currentMonthStart && eventStart <= currentMonthEnd);
    });

    const eventsWithPosition = relevantEvents.map(event => {
      const eventStart = new Date(event.startDate);
      const eventEnd = new Date(event.endDate);
      
      const displayStart = eventStart < currentMonthStart ? currentMonthStart : eventStart;
      const displayEnd = eventEnd > currentMonthEnd ? currentMonthEnd : eventEnd;
      
      const startWeekIndex = Math.floor((displayStart.getDate() - 1 + firstDay) / 7);
      const startDayIndex = (displayStart.getDate() - 1 + firstDay) % 7;
      
      const endWeekIndex = Math.floor((displayEnd.getDate() - 1 + firstDay) / 7);
      const endDayIndex = (displayEnd.getDate() - 1 + firstDay) % 7;
      
      return {
        ...event,
        startWeekIndex,
        startDayIndex,
        endWeekIndex,
        endDayIndex,
        displayStart,
        displayEnd
      };
    });
    
    setProcessedEvents(eventsWithPosition);
  }, [events, month, year, firstDay]);

  const changeMonth = (offset) => {
    setCurrentDate(new Date(year, month + offset, 1));
  };

  const changeYear = (offset) => {
    setCurrentDate(new Date(year + offset, month, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const openModal = (day) => {
    if (day?.currentMonth) {
      const date = new Date(year, month, day.day);
      const formattedDate = formatDate(date);
      setSelectedDate(date);
      setEventData({
        startDate: formattedDate,
        endDate: '',
        eventName: '',
        notes: '',
        color: '#3B82F6',
      });
      setIsModalOpen(true);
    }
  };

  const openQuickAdd = () => {
    const today = new Date();
    const formattedDate = formatDate(today);
    setSelectedDate(today);
    setEventData({
      startDate: formattedDate,
      endDate: '',
      eventName: '',
      notes: '',
      color: '#3B82F6',
    });
    setIsModalOpen(true);
  };

  const formatDate = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEventData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (name) => (date, event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    const formattedDate = date ? formatDate(date) : '';
    setEventData((prev) => ({ ...prev, [name]: formattedDate }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newEvent = {
      ...eventData,
      id: Date.now(),
    };
    setEvents((prev) => [...prev, newEvent]);
    closeModal();
  };

  const formatDisplayDate = (dateStr) => {
    const date = new Date(dateStr);
    const day = date.getDate();
    const month = date.toLocaleString('default', { month: 'short' }); 
    return `${day} ${month}`;
  };

  const formatLongDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const handleEventClick = (event, e) => {
    e.stopPropagation();
    setSelectedEvent(event);
  };

  const closeEventDetails = () => {
    setSelectedEvent(null);
  };

  const deleteEvent = (id) => {
    setEvents(prev => prev.filter(event => event.id !== id));
    closeEventDetails();
  };

  const getEventColor = (color) => {
    const colorMap = {
      '#3B82F6': { bg: 'bg-blue-500', text: 'text-white', border: 'border-blue-600' },
      '#F97316': { bg: 'bg-orange-500', text: 'text-white', border: 'border-orange-600' },
      '#10B981': { bg: 'bg-emerald-500', text: 'text-white', border: 'border-emerald-600' },
      '#EF4444': { bg: 'bg-red-500', text: 'text-white', border: 'border-red-600' },
      '#8B5CF6': { bg: 'bg-purple-500', text: 'text-white', border: 'border-purple-600' },
    };
    
    return colorMap[color] || colorMap['#3B82F6'];
  };

  const renderSpanningEvents = () => {
    if (processedEvents.length === 0) return null;
    
    return processedEvents.map(event => {
      const segments = [];
      const colorClasses = getEventColor(event.color);
      
      for (let weekIndex = event.startWeekIndex; weekIndex <= event.endWeekIndex; weekIndex++) {
        const weekStartDay = weekIndex === event.startWeekIndex ? event.startDayIndex : 0;
        const weekEndDay = weekIndex === event.endWeekIndex ? event.endDayIndex : 6;
        
        const leftPosition = `${(weekStartDay / 7) * 100}%`;
        const width = `${((weekEndDay - weekStartDay + 1) / 7) * 100}%`;
        
        segments.push(
          <div
            key={`${event.id}-week-${weekIndex}`}
            className={`absolute z-10 rounded-md px-2 py-1 text-xs ${colorClasses.bg} ${colorClasses.text} mt-8 border ${colorClasses.border} cursor-pointer hover:opacity-90 transition-all duration-200 shadow-md`}
            style={{
              top: `${weekIndex * 88 + 4}px`,
              left: leftPosition,
              width: width,
            }}
            onClick={(e) => handleEventClick(event, e)}
          >
            <div className="truncate font-medium flex flex-col">
              <span className="font-semibold">{event.eventName}</span>
              <span>{formatDisplayDate(event.startDate)}{event.startDate !== event.endDate ? ` - ${formatDisplayDate(event.endDate)}` : ''}</span>
            </div>
          </div>
        );
      }
      
      return segments;
    });
  };

  // Get today's date for min attribute
  const today = new Date();
  // Parse startDate for min attribute of endDate
  const startDateObj = eventData.startDate ? new Date(eventData.startDate) : null;

  return (
    <>
      <Breadcrumb
        pageName="Calendar"
        breadcrumbs={[{ name: 'Calendar /', link: '#' }]}
      />

      <div className="w-full max-w-full rounded-2xl border border-gray-200 bg-white shadow-xl p-6">
        <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
          <div className="flex items-center gap-4">
            <h2 className="flex items-center text-2xl font-bold text-gray-900">
              <CalendarIcon className="w-6 h-6 mr-2 text-blue-500" />
              {currentDate.toLocaleString('default', {
                month: 'long',
                year: 'numeric',
              })}
            </h2>
            
            <div className="flex items-center bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => changeYear(-1)}
                className="p-2 rounded-md hover:bg-gray-200 transition-all duration-200"
                title="Previous Year"
              >
                <ChevronsLeft className="h-5 w-5 text-gray-600" />
              </button>
              <button
                onClick={() => changeMonth(-1)}
                className="p-2 rounded-md hover:bg-gray-200 transition-all duration-200"
                title="Previous Month"
              >
                <ChevronLeft className="h-5 w-5 text-gray-600" />
              </button>
              <button
                onClick={goToToday}
                className="px-3 py-1.5 mx-1 text-sm font-semibold bg-blue-500 text-white rounded-lg shadow-md hover:bg-blue-600 transition-all duration-200"
              >
                Today
              </button>
              <button
                onClick={() => changeMonth(1)}
                className="p-2 rounded-md hover:bg-gray-200 transition-all duration-200"
                title="Next Month"
              >
                <ChevronRight className="h-5 w-5 text-gray-600" />
              </button>
              <button
                onClick={() => changeYear(1)}
                className="p-2 rounded-md hover:bg-gray-200 transition-all duration-200"
                title="Next Year"
              >
                <ChevronsRight className="h-5 w-5 text-gray-600" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={openQuickAdd}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition-all duration-200 shadow-md"
            >
              <Plus className="h-5 w-5" />
              <span className="text-sm font-semibold">Add Event</span>
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-gray-200 shadow-md bg-white">
          <div className="grid grid-cols-7 bg-gray-100 border-b border-gray-200">
            {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(
              (d, index) => (
                <div
                  key={index}
                  className={`px-2 py-3 text-center text-sm font-semibold text-gray-600 ${
                    index === 0 ? 'rounded-tl-lg' : index === 6 ? 'rounded-tr-lg' : ''
                  }`}
                >
                  <span className="hidden lg:inline">{d}</span>
                  <span className="lg:hidden">{d.slice(0, 3)}</span>
                </div>
              ),
            )}
          </div>

          <div className="divide-y divide-gray-200 relative">
            {renderSpanningEvents()}
            
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="grid grid-cols-7">
                {week.map((day, dayIndex) => (
                  <div
                    key={dayIndex}
                    onClick={day ? () => openModal(day) : undefined}
                    className={`relative min-h-[88px] p-2 border-r border-gray-200 ${
                      dayIndex === 6 ? 'border-r-0' : ''
                    } ${
                      day 
                        ? 'cursor-pointer hover:bg-blue-50 transition-all duration-200 text-gray-900' 
                        : 'bg-gray-50 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    {day && (
                      <div className="flex flex-col h-full group">
                        <div className="flex justify-between items-center">
                          <span className={`inline-flex items-center justify-center ${
                            day.day === new Date().getDate() && 
                            month === new Date().getMonth() && 
                            year === new Date().getFullYear()
                              ? 'w-7 h-7 rounded-full bg-blue-500 text-white font-semibold'
                              : 'text-sm font-semibold'
                          }`}>
                            {day.day}
                          </span>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              openModal(day);
                            }}
                            className="opacity-0 group-hover:opacity-100 hover:bg-blue-100 p-1 rounded-full transition-all duration-200"
                          >
                            <Plus className="w-4 h-4 text-blue-500" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Event Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <div className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-md border border-gray-200 animate-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900 flex items-center">
                <CalendarIcon className="w-5 h-5 mr-2 text-blue-500" />
                Add Event - {selectedDate?.toDateString()}
              </h2>
              <button 
                onClick={closeModal}
                className="text-gray-500 hover:text-gray-700 transition-all duration-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Event Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="eventName"
                    placeholder="Enter event name"
                    value={eventData.eventName}
                    onChange={handleInputChange}
                    required
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  />
                </div>

                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Start Date <span className="text-red-500">*</span>
                    </label>
                    <EnhancedDatePicker
                      selectedDate={eventData.startDate ? new Date(eventData.startDate) : null}
                      onChange={handleDateChange('startDate')}
                      placeholderText="Select start date"
                      minDate={today}
                      monthsShown={1}
                      required
                    />
                  </div>

                  <div className="flex-1">
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      End Date <span className="text-red-500">*</span>
                    </label>
                    <EnhancedDatePicker
                      selectedDate={eventData.endDate ? new Date(eventData.endDate) : null}
                      onChange={handleDateChange('endDate')}
                      placeholderText="Select end date"
                      minDate={startDateObj || today}
                      monthsShown={1}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Event Color
                  </label>
                  <div className="flex gap-2 mt-1">
                    {colorOptions.map((color) => (
                      <button
                        key={color.value}
                        type="button"
                        className={`w-7 h-7 rounded-full transition-all duration-200 ${
                          eventData.color === color.value ? 'ring-2 ring-offset-2 ring-blue-500' : ''
                        } hover:scale-110`}
                        style={{ backgroundColor: color.value }}
                        onClick={() => setEventData(prev => ({ ...prev, color: color.value }))}
                        title={color.label}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Notes
                  </label>
                  <textarea
                    name="notes"
                    placeholder="Add notes about this event (optional)"
                    value={eventData.notes}
                    onChange={handleInputChange}
                    rows="4"
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  ></textarea>
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition-all duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition-all duration-200 shadow-md"
                >
                  Save Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Event Details Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <div className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-md border border-gray-200 animate-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900 flex items-center">
                <div className="w-4 h-4 rounded-full mr-2" style={{ backgroundColor: selectedEvent.color }}></div>
                Event Details
              </h2>
              <button 
                onClick={closeEventDetails}
                className="text-gray-500 hover:text-gray-700 transition-all duration-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5">
              <div className="border-b border-gray-200 pb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  {selectedEvent.eventName}
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-semibold text-gray-600 flex items-center">
                    <Clock className="w-4 h-4 mr-1 text-blue-500" />
                    Start Date
                  </p>
                  <p className="text-sm text-gray-900">
                    {formatLongDate(selectedEvent.startDate)}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-600 flex items-center">
                    <Clock className="w-4 h-4 mr-1 text-blue-500" />
                    End Date
                  </p>
                  <p className="text-sm text-gray-900">
                    {formatLongDate(selectedEvent.endDate)}
                  </p>
                </div>
              </div>

              {selectedEvent.notes && (
                <div>
                  <p className="text-sm font-semibold text-gray-600">Notes</p>
                  <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-lg border border-gray-200 mt-1.5">
                    {selectedEvent.notes}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end space-x-3">
              <button
                onClick={() => deleteEvent(selectedEvent.id)}
                className="px-4 py-2 rounded-lg border border-red-500 text-red-500 hover:bg-red-50 transition-all duration-200 flex items-center"
              >
                <Trash2 className="h-4 w-4 mr-1.5" />
                Delete
              </button>
              <button
                onClick={closeEventDetails}
                className="px-4 py-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition-all duration-200 shadow-md"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Calendar;