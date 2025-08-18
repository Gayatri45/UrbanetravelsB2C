import { useState } from "react";
import Breadcrumb from "../Breadcrumb";

const SetMarkup = () => {
  const [selectedTab, setSelectedTab] = useState(1);
  const [enabled, setEnabled] = useState(false);

  const tabs = [
    "Price Markup",
    "International Price",
    "Hotel Markup",
    "Buses Markup",
    "Holidays Markup",
    "Low Balance Alert",
    "Train Service Charge",
  ];

  const renderTable = (tabIndex) => {
    const commonInputClasses =
      "w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50";
    const commonSelectClasses =
      "w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50 appearance-none bg-[url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 20 20%27 fill=%27%23F97316%27%3E%3Cpath fill-rule=%27evenodd%27 d=%27M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z%27 clip-rule=%27evenodd%27/%3E%3C/svg%3E')] bg-no-repeat bg-[right_0.5rem_center] bg-[length:16px_16px]";

    switch (tabIndex) {
      case 1:
      case 2:
        return (
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-200">
                <tr>
                  <th className="px-3 py-2 text-left text-sm font-medium text-gray-800 uppercase tracking-wider">
                    Airline Code
                  </th>
                  <th className="px-3 py-2 text-left text-sm font-medium text-gray-800 uppercase tracking-wider">
                    Markup Type
                  </th>
                  <th className="px-3 py-2 text-left text-sm font-medium text-gray-800 uppercase tracking-wider">
                    Markup On
                  </th>
                  <th className="px-3 py-2 text-left text-sm font-medium text-gray-800 uppercase tracking-wider">
                    Markup Value
                  </th>
                  <th className="px-3 py-2 text-left text-sm font-medium text-gray-800 uppercase tracking-wider">
                    Maximum Markup
                  </th>
                </tr>
              </thead>
              <tbody className="bg-gray-100 divide-y divide-gray-200">
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="px-3 py-2 whitespace-nowrap text-sm font-medium text-gray-800">
                    S5
                  </td>
                  <td className="px-3 py-2">
                    <select className={commonSelectClasses}>
                      <option value="fixed">Fixed</option>
                      <option value="percent">Percent</option>
                    </select>
                  </td>
                  <td className="px-3 py-2">
                    <select className={commonSelectClasses}>
                      <option value="full-fare">Full Fare</option>
                    </select>
                  </td>
                  <td className="px-3 py-2">
                    <input type="text" placeholder="500" className={commonInputClasses} />
                  </td>
                  <td className="px-3 py-2">
                    <input type="text" placeholder="500" className={commonInputClasses} />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        );
      case 3:
      case 4:
      case 5:
        return (
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-200">
                <tr>
                  <th className="px-3 py-2 text-left text-sm font-medium text-gray-800 uppercase tracking-wider">
                    Markup Type
                  </th>
                  <th className="px-3 py-2 text-left text-sm font-medium text-gray-800 uppercase tracking-wider">
                    Markup On
                  </th>
                  <th className="px-3 py-2 text-left text-sm font-medium text-gray-800 uppercase tracking-wider">
                    Markup Value
                  </th>
                  <th className="px-3 py-2 text-left text-sm font-medium text-gray-800 uppercase tracking-wider">
                    Maximum Markup
                  </th>
                </tr>
              </thead>
              <tbody className="bg-gray-100 divide-y divide-gray-200">
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="px-3 py-2">
                    <select className={commonSelectClasses}>
                      <option value="fixed">Fixed</option>
                      <option value="percent">Percent</option>
                    </select>
                  </td>
                  <td className="px-3 py-2">
                    <select className={commonSelectClasses}>
                      <option value="full-fare">Full Fare</option>
                    </select>
                  </td>
                  <td className="px-3 py-2">
                    <input type="text" placeholder="500" className={commonInputClasses} />
                  </td>
                  <td className="px-3 py-2">
                    <input type="text" placeholder="500" className={commonInputClasses} />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        );
      case 6:
        return (
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-200">
                <tr>
                  <th className="px-3 py-2 text-left text-sm font-medium text-gray-800 uppercase tracking-wider">
                    Notification Settings
                  </th>
                  <th className="px-3 py-2 text-left text-sm font-medium text-gray-800 uppercase tracking-wider">
                    Alert When Deposit is Below
                  </th>
                </tr>
              </thead>
              <tbody className="bg-gray-100 divide-y divide-gray-200">
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="px-3 py-2">
                    <div className="flex items-center">
                      <label className="inline-flex items-center cursor-pointer flex-wrap">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={enabled}
                          onChange={() => setEnabled(!enabled)}
                        />
                        <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-orange-300/50 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-200 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-300"></div>
                        <span className="ms-3 text-sm font-medium text-gray-800 mt-2 sm:mt-0 w-full sm:w-auto">
                          Enable Low Balance Alert
                        </span>
                      </label>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <div className="relative">
                      <input type="text" placeholder="40" className={commonInputClasses} />
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        );
      case 7:
        return (
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-200">
                <tr>
                  <th className="px-3 py-2 text-left text-sm font-medium text-gray-800 uppercase tracking-wider">
                    Class Type
                  </th>
                  <th className="px-3 py-2 text-left text-sm font-medium text-gray-800 uppercase tracking-wider">
                    Charges Type
                  </th>
                  <th className="px-3 py-2 text-left text-sm font-medium text-gray-800 uppercase tracking-wider">
                    Charges On
                  </th>
                  <th className="px-3 py-2 text-left text-sm font-medium text-gray-800 uppercase tracking-wider">
                    Charges Value
                  </th>
                  <th className="px-3 py-2 text-left text-sm font-medium text-gray-800 uppercase tracking-wider">
                    Maximum Charges
                  </th>
                </tr>
              </thead>
              <tbody className="bg-gray-100 divide-y divide-gray-200">
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="px-3 py-2 whitespace-nowrap text-sm font-medium text-gray-800">
                    AC
                  </td>
                  <td className="px-3 py-2">
                    <select className={commonSelectClasses}>
                      <option value="fixed">Fixed</option>
                      <option value="percent">Percent</option>
                    </select>
                  </td>
                  <td className="px-3 py-2">
                    <select className={commonSelectClasses}>
                      <option value="full-fare">Full Fare</option>
                    </select>
                  </td>
                  <td className="px-3 py-2">
                    <input type="text" placeholder="40" className={commonInputClasses} />
                  </td>
                  <td className="px-3 py-2">
                    <input type="text" placeholder="20" className={commonInputClasses} />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="p-4 md:p-6">
      <div className="border border-gray-200 rounded-lg shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg">
        <div className="border-b border-gray-200">
          <nav className="flex overflow-x-auto scrollbar-hide -mb-px bg-gray-200">
            {tabs.map((tabName, index) => (
              <button
                key={index}
                className={`px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors duration-300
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
            <h2 className="text-2xl font-bold text-gray-800">{tabs[selectedTab - 1]} Settings</h2>
            <p className="text-gray-600 text-sm mt-1">Configure your {tabs[selectedTab - 1].toLowerCase()} parameters</p>
          </div>

          {renderTable(selectedTab)}

          <div className="mt-4 flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-4">
            <button className="px-4 py-2 rounded-lg border border-gray-200 text-gray-800 hover:bg-gray-50 transition-colors text-sm shadow-md">
              Cancel
            </button>
            <button className="px-4 py-2 rounded-lg bg-orange-300 text-gray-800 hover:bg-orange-400 transition-colors text-sm shadow-md">
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SetMarkup;