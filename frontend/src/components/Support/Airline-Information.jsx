import { Plane, Phone, AlertCircle, Info, ArrowRight } from "lucide-react";

const AirlineInformation = () => {
  const data = [
    {
      slNo: '1',
      airlineName: 'Air India',
      contact1: '+91 9876543210',
      contact2: '+91 9876543211',
      contact3: '+91 9876543212',
      contact4: '+91 9876543213',
    },
    {
      slNo: '2',
      airlineName: 'IndiGo',
      contact1: '+91 9765432109',
      contact2: '+91 9765432110',
      contact3: '+91 9765432111',
      contact4: '+91 9765432112',
    },
    {
      slNo: '3',
      airlineName: 'SpiceJet',
      contact1: '+91 9654321098',
      contact2: '+91 9654321099',
      contact3: '+91 9654321100',
      contact4: '+91 9654321101',
    },
    {
      slNo: '4',
      airlineName: 'Vistara',
      contact1: '+91 9543210987',
      contact2: '+91 9543210988',
      contact3: '+91 9543210989',
      contact4: '+91 9543210990',
    },
  ];

  return (
    <div className="p-4 md:p-6">
      <div className="flex items-center mb-4">
        <div className="p-2 bg-orange-300 rounded-full text-gray-800 shadow-md mr-3">
          <Plane size={20} className="text-orange-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Airline Information</h1>
          <p className="text-sm text-gray-600">Get airline contact details</p>
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 bg-gray-100 shadow-md overflow-hidden mb-4 transition-all duration-300 hover:shadow-lg">
        <div className="bg-gray-200 py-3 px-4">
          <div className="flex flex-col space-y-0.5">
            <h3 className="text-base font-semibold text-gray-800">Airline Contact Directory</h3>
            <p className="text-gray-600 text-xs">Emergency contact information for airlines</p>
          </div>
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-200 text-left">
                <th className="py-2 px-4 font-medium text-gray-800 text-sm w-12">No.</th>
                <th className="py-2 px-4 font-medium text-gray-800 text-sm min-w-[180px]">Airline</th>
                <th className="py-2 px-4 font-medium text-gray-800 text-sm">Contacts</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item, index) => (
                <tr
                  key={index}
                  className="border-t border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  <td className="py-2 px-4 text-gray-800 align-top">{item.slNo}</td>
                  <td className="py-2 px-4 text-gray-800 font-medium align-top">{item.airlineName}</td>
                  <td className="py-2 px-4">
                    <div className="grid grid-cols-2 gap-2">
                      {[item.contact1, item.contact2, item.contact3, item.contact4].filter(Boolean).map((contact, i) => (
                        <a
                          key={i}
                          href={`tel:${contact.replace(/\s+/g, '')}`}
                          className="text-gray-600 hover:text-orange-400 transition-colors flex items-center text-sm"
                        >
                          <Phone className="h-3.5 w-3.5 mr-2 text-orange-400 flex-shrink-0" />
                          <span className="truncate">{contact}</span>
                        </a>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="block md:hidden divide-y divide-gray-200">
          {data.map((item, index) => (
            <div key={index} className="p-3">
              <div className="flex items-start space-x-3">
                <div className="bg-orange-300 rounded-full h-5 w-5 flex items-center justify-center text-gray-800 font-medium text-xs mt-0.5 flex-shrink-0">
                  {item.slNo}
                </div>
                <div>
                  <div className="font-medium text-gray-800 mb-1">{item.airlineName}</div>
                  <div className="grid grid-cols-1 gap-1">
                    {[item.contact1, item.contact2, item.contact3, item.contact4].filter(Boolean).map((contact, i) => (
                      <a
                        key={i}
                        href={`tel:${contact.replace(/\s+/g, '')}`}
                        className="text-gray-600 hover:text-orange-400 transition-colors flex items-center text-sm"
                      >
                        <Phone className="h-3 w-3 mr-2 text-orange-400 flex-shrink-0" />
                        <span>{contact}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 bg-gray-100 shadow-md overflow-hidden mb-4 transition-all duration-300 hover:shadow-lg">
        <div className="bg-gray-200 py-2 px-4">
          <h3 className="text-sm font-semibold text-gray-800 flex items-center">
            <Info className="h-4 w-4 mr-2 text-orange-400" />
            Important Notice
          </h3>
        </div>
        <div className="p-3">
          <p className="text-gray-600 text-sm">Here are the airline contact numbers for emergency use.</p>
        </div>
      </div>

      <div className="rounded-lg border border-orange-200 bg-orange-50 shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg">
        <div className="bg-orange-300 py-2 px-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-gray-800 flex items-center">
                <AlertCircle className="h-4 w-4 mr-2 text-orange-400" />
                Important Notice
              </h3>
              <p className="text-gray-600 text-xs mt-0.5">Please read carefully</p>
            </div>
          </div>
        </div>
        <div className="p-3">
          <div className="flex items-start space-x-2">
            <AlertCircle className="h-4 w-4 text-orange-400 flex-shrink-0 mt-0.5" />
            <p className="text-gray-800 text-sm font-medium">
              Service Charge of Rs. 25/Passenger for cancellations after 5th January 2011.
            </p>
          </div>
          <div className="mt-2 ml-6">
            <p className="text-gray-800 text-sm font-medium">Cancel with airline directly if:</p>
            <ul className="mt-1 space-y-1">
              {["Departure within 24 hours", "Helpdesk unavailable"].map((item, index) => (
                <li key={index} className="flex items-start">
                  <ArrowRight className="h-3 w-3 text-orange-400 mr-1 mt-1 flex-shrink-0" />
                  <span className="text-gray-600 text-xs">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AirlineInformation;