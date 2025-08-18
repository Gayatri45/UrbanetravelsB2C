import { BsAirplane } from 'react-icons/bs';
import Breadcrumb from '../Breadcrumb';
import { Info, AlertCircle, Airplay, Clock, User, RefreshCw, XCircle } from "lucide-react";

const CancellationPolicy = () => {
  const cancellationData = [
    {
      airline: 'Vistara',
      nonRefundableClass: 'NSIL',
      cancellationCharges: 'As Per Fare And Class Basis 0',
      reschedulingCharges: 'As Per Fare And Class Basis 0',
      cancelChargesForInfant: 'As Per AirLines 0',
      noShowRefunds: 'ONLY SOME TAXES',
      xxl: '4 Hrs',
      reschTime: '4 Hrs',
    },
    {
      airline: 'Air Asia',
      nonRefundableClass: 'NIL',
      cancellationCharges: 'INR 2250',
      reschedulingCharges: 'Fare Difference + INR 1750',
      cancelChargesForInfant: 'NIL 0',
      noShowRefunds: 'ONLY SOME TAXES',
      xxl: '55 Hrs',
      reschTime: '60 Hrs',
    },
  ];

  const columns = [
    { 
      key: 'airline', 
      name: 'Airline', 
      icon: <BsAirplane className="h-4 w-4 mr-2 text-orange-400" />,
      mobileLabel: 'Airline'
    },
    { 
      key: 'nonRefundableClass', 
      name: 'Non-Refundable', 
      icon: null,
      mobileLabel: 'Non-Refundable'
    },
    { 
      key: 'cancellationCharges', 
      name: 'Cancellation', 
      icon: <XCircle className="h-3 w-3 mr-2 text-orange-400" />,
      mobileLabel: 'Cancellation Charges'
    },
    { 
      key: 'reschedulingCharges', 
      name: 'Rescheduling', 
      icon: <RefreshCw className="h-3 w-3 mr-2 text-orange-400" />,
      mobileLabel: 'Rescheduling Charges'
    },
    { 
      key: 'cancelChargesForInfant', 
      name: 'Infant', 
      icon: <User className="h-3 w-3 mr-2 text-orange-400" />,
      mobileLabel: 'Infant Charges'
    },
    { 
      key: 'noShowRefunds', 
      name: 'No Show', 
      icon: null,
      mobileLabel: 'No Show Refunds'
    },
    { 
      key: 'xxl', 
      name: 'XXL Time', 
      icon: <Clock className="h-3 w-3 mr-2 text-orange-400" />,
      mobileLabel: 'XXL Time'
    },
    { 
      key: 'reschTime', 
      name: 'Resch Time', 
      icon: null,
      mobileLabel: 'Reschedule Time'
    },
  ];

  return (
    <div className="p-4 md:p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <div className="p-2 bg-orange-300 rounded-full text-gray-800 shadow-md mr-3">
            <Airplay size={16} className="text-orange-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Cancellation Policy</h1>
            <p className="text-sm text-gray-600">
              Detailed airline cancellation policies and charges
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 bg-gray-100 shadow-md overflow-hidden mb-4 transition-all duration-300 hover:shadow-lg">
        <div className="bg-gray-200 py-3 px-4">
          <h3 className="text-base font-semibold text-gray-800 flex items-center justify-center">
            Airline Cancellation Policies
            <Info className="h-3 w-3 ml-1 text-orange-400" />
          </h3>
        </div>

        <div className="hidden md:block overflow-x-auto scrollbar-hide">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-200">
              <tr>
                {columns.map((column, index) => (
                  <th
                    key={index}
                    scope="col"
                    className={`px-3 py-2 text-left text-sm font-semibold text-gray-800 uppercase tracking-wider ${
                      index === 0 ? 'sticky left-0 bg-gray-200 z-10' : ''
                    }`}
                  >
                    <div className="flex items-center">
                      {column.icon}
                      {column.name}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-gray-100 divide-y divide-gray-200">
              {cancellationData.map((item, rowIndex) => (
                <tr 
                  key={rowIndex} 
                  className="hover:bg-gray-50 transition-colors"
                >
                  {columns.map((column, colIndex) => (
                    <td
                      key={colIndex}
                      className={`px-3 py-2 whitespace-nowrap text-sm ${
                        colIndex === 0 
                          ? 'text-gray-800 font-semibold sticky left-0 bg-gray-100 z-10'
                          : 'text-gray-600'
                      }`}
                    >
                      {item[column.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="md:hidden">
          {cancellationData.map((item, index) => (
            <div
              key={index}
              className="border-b border-gray-200 p-3 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center mb-2">
                <div className="bg-orange-300 p-1 rounded-full mr-2 text-gray-800">
                  <Airplay className="h-3 w-3 text-orange-400" />
                </div>
                <span className="font-semibold text-gray-800 text-sm">
                  {item.airline}
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                {columns.slice(1).map((column, colIndex) => (
                  <div key={colIndex} className="col-span-1">
                    <p className="text-xs text-gray-600 mb-0.5">
                      {column.mobileLabel}
                    </p>
                    <p className="text-xs font-medium text-gray-800">
                      {item[column.key]}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-orange-200 bg-orange-50 p-3 shadow-md">
        <div className="flex items-start">
          <AlertCircle className="h-3 w-3 text-orange-400 mt-0.5 mr-2 flex-shrink-0" />
          <div>
            <h4 className="font-semibold text-orange-400 text-sm mb-1">
              Important Cancellation Notice
            </h4>
            <ul className="text-orange-400 space-y-1 text-xs">
              <li className="flex items-start">
                <span className="inline-block mr-1">•</span>
                <span>Service Charge of Rs.25/Passenger will be charged for cancellations</span>
              </li>
              <li className="flex items-start">
                <span className="inline-block mr-1">•</span>
                <span>IN CASE OF CANCELLATION LESS THAN 48 HOURS KINDLY CALL THE RESPECTIVE AIRLINES FOR CANCELLATION/REBOOKING AND THEN INFORM B2b Test 2021 FOR REFUNDS/CONFIRMATION</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CancellationPolicy;