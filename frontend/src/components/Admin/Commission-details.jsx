import { useState } from 'react';
import Breadcrumb from '../Breadcrumb';

const CommissionDetails = () => {
  const [selectedTab, setSelectedTab] = useState(1);

  const tabs = [
    'Price Markup Setting',
    'International Commission Settings',
    'Hotel Commission',
    'Buses Commission',
    'Holidays Commission',
  ];

  const renderTable = (tabIndex) => {
    const inputClasses = "w-full p-2 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50";
    const selectClasses = "w-full p-2 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50 appearance-none bg-[url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 20 20%27 fill=%27%23F97316%27%3E%3Cpath fill-rule=%27evenodd%27 d=%27M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z%27 clip-rule=%27evenodd%27/%3E%3C/svg%3E')] bg-no-repeat bg-[right_0.5rem_center] bg-[length:16px_16px]";

    switch (tabIndex) {
      case 1:
        return (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-200">
              <tr>
                {['Airline Code', 'Commission Type', 'Basic', 'YQ', 'Full Fare', 'Cash Back', 'Transaction Fees Type', 'Transaction Fees On', 'Transaction Fees'].map((header) => (
                  <th key={header} className="px-3 py-2 text-left text-sm font-medium text-gray-800 uppercase tracking-wider">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-gray-100 divide-y divide-gray-200">
              <tr>
                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-800">S5</td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <select className={selectClasses}>
                    <option value="fixed">Fixed</option>
                    <option value="percent">Percent</option>
                  </select>
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <input type="text" placeholder="500" className={inputClasses} />
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <input type="text" placeholder="500" className={inputClasses} />
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <input type="text" placeholder="500" className={inputClasses} />
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <input type="text" placeholder="500" className={inputClasses} />
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <select className={selectClasses}>
                    <option value="fixed">Fixed</option>
                    <option value="percent">Percent</option>
                  </select>
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <select className={selectClasses}>
                    <option value="full-fare">Basic Fare</option>
                  </select>
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <input type="text" placeholder="500" className={inputClasses} />
                </td>
              </tr>
            </tbody>
          </table>
        );
      case 2:
        return (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-200">
              <tr>
                {['Airline Code', 'Commission Type', 'Commission On', 'Commission Value', 'Maximum Commission', 'Transaction Fees Type', 'Transaction Fees On', 'Transaction Fees'].map((header) => (
                  <th key={header} className="px-3 py-2 text-left text-sm font-medium text-gray-800 uppercase tracking-wider">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-gray-100 divide-y divide-gray-200">
              <tr>
                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-800">S5</td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <select className={selectClasses}>
                    <option value="fixed">Fixed</option>
                    <option value="percent">Percent</option>
                  </select>
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <select className={selectClasses}>
                    <option value="full-fare">Basic Fare</option>
                  </select>
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <input type="text" placeholder="500" className={inputClasses} />
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <input type="text" placeholder="500" className={inputClasses} />
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <select className={selectClasses}>
                    <option value="fixed">Fixed</option>
                    <option value="percent">Percent</option>
                  </select>
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <select className={selectClasses}>
                    <option value="full-fare">Basic Fare</option>
                  </select>
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <input type="text" placeholder="500" className={inputClasses} />
                </td>
              </tr>
            </tbody>
          </table>
        );
      case 3:
      case 4:
      case 5:
        return (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-200">
              <tr>
                {['Commission Type', 'Commission On', 'Commission Value', 'Transaction Fees Type', 'Transaction Fees On', 'Transaction Fees'].map((header) => (
                  <th key={header} className="px-3 py-2 text-left text-sm font-medium text-gray-800 uppercase tracking-wider">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-gray-100 divide-y divide-gray-200">
              <tr>
                <td className="px-3 py-2 whitespace-nowrap">
                  <select className={selectClasses}>
                    <option value="fixed">Fixed</option>
                    <option value="percent">Percent</option>
                  </select>
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <select className={selectClasses}>
                    <option value="full-fare">Basic Fare</option>
                  </select>
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <input type="text" placeholder="500" className={inputClasses} />
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <select className={selectClasses}>
                    <option value="fixed">Fixed</option>
                    <option value="percent">Percent</option>
                  </select>
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <select className={selectClasses}>
                    <option value="full-fare">Basic Fare</option>
                  </select>
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <input type="text" placeholder="500" className={inputClasses} />
                </td>
              </tr>
            </tbody>
          </table>
        );
      default:
        return null;
    }
  };

  return (
    <div className="p-4 md:p-6">
      <div className="bg-gray-100 rounded-lg shadow-md border border-gray-200 overflow-hidden transition-all duration-300 hover:shadow-lg">
        <div className="border-b border-gray-200">
          <nav className="flex overflow-x-auto scrollbar-hide -mb-px bg-gray-200">
            {tabs.map((tabName, index) => (
              <button
                key={index}
                className={`py-3 px-4 text-sm font-medium whitespace-nowrap border-b-2 transition-colors duration-300
                  ${selectedTab === index + 1
                    ? 'border-orange-300 text-gray-800 bg-orange-50'
                    : 'border-transparent text-gray-600 hover:text-gray-800 hover:bg-gray-50'}`}
                onClick={() => setSelectedTab(index + 1)}
              >
                {tabName}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-4">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-gray-800">{tabs[selectedTab - 1]}</h3>
          </div>

          <div className="overflow-x-auto rounded-lg border border-gray-200">
            {renderTable(selectedTab)}
          </div>

          <div className="mt-4 flex justify-end flex-col gap-3 md:flex-row-reverse">
            <button className="px-4 py-2 rounded-lg bg-orange-300 text-gray-800 hover:bg-orange-400 focus:ring-2 focus:ring-orange-300/50 text-sm font-medium shadow-md">
              Save Changes
            </button>
            <button className="px-4 py-2 rounded-lg border border-gray-200 text-gray-800 hover:bg-gray-50 focus:ring-2 focus:ring-orange-300/50 text-sm font-medium shadow-md">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommissionDetails;