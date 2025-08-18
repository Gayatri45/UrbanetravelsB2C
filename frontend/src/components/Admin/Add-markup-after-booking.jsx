import { useState } from 'react';
import Breadcrumb from '../Breadcrumb';
import { Search, Calendar, Briefcase, ArrowRight, Info } from 'lucide-react';

const AddMarkupAfterBooking = () => {
  const [selectedService, setSelectedService] = useState('');
  const [bookingId, setBookingId] = useState('');

  const serviceOptions = [
    { value: 'flight', label: 'Flight' },
    { value: 'bus', label: 'Bus' },
    { value: 'cab', label: 'Cab' },
    { value: 'car', label: 'Car' },
  ];

  return (
    <div className="p-4 md:p-6">
      <div className="flex items-center mb-4">
        <div className="p-2 bg-orange-300 rounded-full text-gray-800 shadow-md mr-3">
          <Briefcase size={20} className="text-orange-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Add Markup After Booking</h1>
          <p className="text-sm text-gray-600">Search for a booking to apply additional charges</p>
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 bg-gray-100 shadow-md overflow-hidden mb-4 transition-all duration-300 hover:shadow-lg">
        <div className="p-3 bg-orange-50">
          <div className="flex items-center">
            <Info size={16} className="mr-2 text-orange-400 flex-shrink-0" />
            <p className="text-sm font-medium text-gray-800">
              You can add additional charges or markups to existing bookings. Search for a booking first to apply changes.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 bg-gray-100 shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg">
        <div className="bg-gray-200 py-3 px-4">
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-orange-400" />
            <h3 className="text-base font-semibold text-gray-800">Add Markup</h3>
          </div>
        </div>

        <div className="p-4">
          <div className="mb-4 flex flex-col gap-4 lg:flex-row">
            <div className="w-full lg:w-1/2">
              <label className="mb-1 block text-sm font-medium text-gray-800">
                Choose Service <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  className="w-full appearance-none rounded-lg border border-gray-200 bg-white py-2 px-10 text-gray-800 text-sm outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                  value={selectedService}
                  onChange={(e) => setSelectedService(e.target.value)}
                >
                  <option value="">Select a service type</option>
                  {serviceOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <span className="absolute top-1/2 left-3 -translate-y-1/2 text-orange-400">
                  <Briefcase size={16} />
                </span>
                <span className="absolute top-1/2 right-3 -translate-y-1/2 text-orange-400">
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                    <path fillRule="evenodd" clipRule="evenodd" d="M5.29289 8.29289C5.68342 7.90237 6.31658 7.90237 6.70711 8.29289L12 13.5858L17.2929 8.29289C17.6834 7.90237 18.3166 7.90237 18.7071 8.29289C19.0976 8.68342 19.0976 9.31658 18.7071 9.70711L12.7071 15.7071C12.3166 16.0976 11.6834 16.0976 11.2929 15.7071L5.29289 9.70711C4.90237 9.31658 4.90237 8.68342 5.29289 8.29289Z" />
                  </svg>
                </span>
              </div>
            </div>

            <div className="w-full lg:w-1/2">
              <label className="mb-1 block text-sm font-medium text-gray-800">
                Confirmation Number/Booking ID <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g., BK-29578 or FL-23456"
                  className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-10 pr-4 text-gray-800 text-sm outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                  value={bookingId}
                  onChange={(e) => setBookingId(e.target.value)}
                />
                <span className="absolute top-1/2 left-3 -translate-y-1/2 text-orange-400">
                  <Search size={16} />
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
            <div className="text-xs text-gray-600 flex items-center">
              <Info size={14} className="mr-2 text-orange-400" />
              <span>Enter the booking details to search and apply markup</span>
            </div>
            <button
              className="group flex items-center justify-center gap-2 rounded-lg bg-orange-300 py-2 px-5 font-medium text-gray-800 transition-all hover:bg-orange-400 focus:ring-2 focus:ring-orange-300/50 shadow-md"
            >
              <span>Search Booking</span>
              <ArrowRight size={16} className="text-orange-400 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddMarkupAfterBooking;