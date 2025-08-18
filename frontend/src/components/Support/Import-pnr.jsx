import { useState } from 'react';
import { Search, Plane, Building, Code, ChevronDown, User2, User } from 'lucide-react';

const ImportPNR = () => {
  const [formData, setFormData] = useState({
    agencyName: '',
    agencyCode: '',
    pnr: '',
    airlineType: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Form submitted:', formData);
  };

  return (
    <div className="p-4 md:p-6">
      <div className="flex items-center mb-4">
        <div className="p-2 bg-orange-300 rounded-full text-gray-800 shadow-md mr-3">
          <User2 size={20} className="text-orange-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight leading-tight">
            Import PNR
          </h1>
          <p className="text-sm text-gray-600">
            Get your booking information
          </p>
        </div>
      </div>

      <div className="bg-gray-100 rounded-lg shadow-md border border-gray-200 overflow-hidden transition-all duration-300 hover:shadow-lg">
        <div className="bg-gray-200 text-gray-800 px-4 py-3 flex gap-2 items-center">
          <User className="text-orange-400" size={16} />
          <h3 className="text-base font-semibold">
            Booking Details
          </h3>
        </div>
        
        <form onSubmit={handleSubmit} className="transition-all duration-300">
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="group">
                <label className="flex items-center gap-1 text-sm font-medium text-gray-800 mb-1">
                  <Building size={14} className="text-orange-400" />
                  Agency Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="agencyName"
                    value={formData.agencyName}
                    onChange={handleChange}
                    placeholder="Enter Agency Name"
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 placeholder-gray-600 transition-all duration-200 hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                  />
                </div>
              </div>

              <div className="group">
                <label className="flex items-center gap-1 text-sm font-medium text-gray-800 mb-1">
                  <Code size={14} className="text-orange-400" />
                  Agency Code
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="agencyCode"
                    value={formData.agencyCode}
                    onChange={handleChange}
                    placeholder="Enter Agency Code"
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 placeholder-gray-600 transition-all duration-200 hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="group">
                <label className="flex items-center gap-1 text-sm font-medium text-gray-800 mb-1">
                  <Search size={14} className="text-orange-400" />
                  PNR <span className="text-red-500 ml-1">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="pnr"
                    value={formData.pnr}
                    onChange={handleChange}
                    placeholder="Enter PNR"
                    required
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 placeholder-gray-600 transition-all duration-200 hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                  />
                </div>
                <p className="mt-1 text-xs text-gray-600">
                  6-character booking reference code
                </p>
              </div>

              <div className="group">
                <label className="flex items-center gap-1 text-sm font-medium text-gray-800 mb-1">
                  <Plane size={14} className="text-orange-400" />
                  Airline Type
                </label>
                <div className="relative">
                  <select 
                    name="airlineType"
                    value={formData.airlineType}
                    onChange={handleChange}
                    className="w-full px-3 py-2 pr-8 rounded-lg border border-gray-200 bg-white text-gray-800 transition-all duration-200 hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50 appearance-none"
                  >
                    <option value="">Select Airline Type</option>
                    <option value="domestic">Domestic</option>
                    <option value="international">International</option>
                    <option value="charter">Charter</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                    <ChevronDown size={16} className="text-orange-400" />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-start">
              <button 
                type="submit"
                className="px-4 py-2 rounded-lg bg-orange-300 text-gray-800 font-medium transition-all duration-200 shadow-md hover:bg-orange-400 hover:shadow-lg focus:ring-2 focus:ring-orange-300/50 flex items-center justify-center gap-2"
              >
                <Search size={16} className="text-orange-400" />
                Retrieve Booking
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ImportPNR;