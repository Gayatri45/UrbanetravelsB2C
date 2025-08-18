import Breadcrumb from '../Breadcrumb';
import { 
  CreditCard, 
  Calendar, 
  Mail, 
  Phone, 
  DollarSign, 
  FileText, 
  Building, 
  Code, 
  Send, 
  User,
  Lock,
  Shield,
  Wallet,
  Clock,
  AlertCircle,
  Landmark,
  HandCoins
} from 'lucide-react';

const CreditRequest = () => {
  return (
    <div className="p-4 md:p-6">
      <div className="flex items-center mb-4">
        <div className="p-2 bg-orange-300 rounded-full text-gray-800 shadow-md mr-3">
          <CreditCard size={20} className="text-orange-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Credit Card Request</h1>
          <p className="text-sm text-gray-600">Send credit card request</p>
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 bg-gray-100 shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg">
        <div className="bg-gray-200 py-3 px-4">
          <div className="flex items-center gap-2">
            <Wallet className="h-4 w-4 text-orange-400" />
            <div>
              <h3 className="text-base font-semibold text-gray-800">
                Credit Request Form
              </h3>
              <p className="text-xs text-gray-600 flex items-center">
                <Shield className="h-3 w-3 mr-1 text-orange-400" /> Secure credit application
              </p>
            </div>
          </div>
        </div>
        
        <form action="#">
          <div className="p-4">
            <div className="mb-4">
              <h4 className="text-xs uppercase text-gray-600 font-semibold mb-2 flex items-center">
                Agency Information
              </h4>
              <div className="flex flex-col gap-4 xl:flex-row">
                <div className="w-full xl:w-1/2">
                  <label className="mb-1 text-sm text-gray-800 font-medium flex items-center">
                    <User className="h-3 w-3 mr-1 text-orange-400" /> Agency Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-orange-400">
                      <Building className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      placeholder="Enter Agency Name"
                      className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-10 pr-4 text-sm font-medium outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                    />
                  </div>
                </div>

                <div className="w-full xl:w-1/2">
                  <label className="mb-1 text-sm text-gray-800 font-medium flex items-center">
                    <Lock className="h-3 w-3 mr-1 text-orange-400" /> Agency Code
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-orange-400">
                      <Code className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      placeholder="Enter Agency Code"
                      className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-10 pr-4 text-sm font-medium outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-4">
              <h4 className="text-xs uppercase text-gray-600 font-semibold mb-2 flex items-center">
                Last Deposit Details
              </h4>
              <div className="flex flex-col gap-4 xl:flex-row">
                <div className="w-full xl:w-1/2">
                  <label className="mb-1 text-sm text-gray-800 font-medium flex items-center">
                    <HandCoins className="h-3 w-3 mr-1 text-orange-400" /> Last Deposit Amount <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-orange-400">
                      <DollarSign className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      placeholder="Enter Last Deposit Amount"
                      className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-10 pr-4 text-sm font-medium outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                    />
                  </div>
                </div>

                <div className="w-full xl:w-1/2">
                  <label className="mb-1 text-sm text-gray-800 font-medium flex items-center">
                    <Clock className="h-3 w-3 mr-1 text-orange-400" /> Last Deposit Date <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-orange-400">
                      <Calendar className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      placeholder="Enter Last Deposit Date"
                      className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-10 pr-4 text-sm font-medium outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-4">
              <h4 className="text-xs uppercase text-gray-600 font-semibold mb-2 flex items-center">
                Contact Information
              </h4>
              <div className="flex flex-col gap-4 xl:flex-row">
                <div className="w-full xl:w-1/2">
                  <label className="mb-1 text-sm text-gray-800 font-medium flex items-center">
                    <Mail className="h-3 w-3 mr-1 text-orange-400" /> Email <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-orange-400">
                      <Mail className="h-4 w-4" />
                    </div>
                    <input
                      type="email"
                      placeholder="Enter Email"
                      className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-10 pr-4 text-sm font-medium outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                    />
                  </div>
                </div>

                <div className="w-full xl:w-1/2">
                  <label className="mb-1 text-sm text-gray-800 font-medium flex items-center">
                    <Phone className="h-3 w-3 mr-1 text-orange-400" /> Contact No.
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-orange-400">
                      <Phone className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      placeholder="Enter Contact No."
                      className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-10 pr-4 text-sm font-medium outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-4">
              <h4 className="text-xs uppercase text-gray-600 font-semibold mb-2 flex items-center">
                Credit Details
              </h4>
              <div className="flex flex-col gap-4 xl:flex-row mb-4">
                <div className="w-full xl:w-1/2">
                  <label className="mb-1 text-sm text-gray-800 font-medium flex items-center">
                    <DollarSign className="h-3 w-3 mr-1 text-orange-400" /> Credit Amount Needed <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-orange-400">
                      <DollarSign className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      placeholder="Enter Credit Amount Needed"
                      className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-10 pr-4 text-sm font-medium outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                    />
                  </div>
                </div>

                <div className="w-full xl:w-1/2">
                  <label className="mb-1 text-sm text-gray-800 font-medium flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1 text-orange-400" /> Credit Already Pending <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-orange-400">
                      <DollarSign className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      placeholder="Enter Credit Already Pending"
                      className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-10 pr-4 text-sm font-medium outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                    />
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <label className="mb-1 text-sm text-gray-800 font-medium flex items-center">
                  <Building className="h-3 w-3 mr-1 text-orange-400" /> Credit Request To
                </label>
                <div className="relative">
                  <select className="w-full appearance-none rounded-lg border border-gray-200 bg-white py-2 pl-10 pr-10 text-sm font-medium outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50">
                    <option value="">Urbane Travels</option>
                    <option value="option2">Global Ventures</option>
                    <option value="option3">City Express</option>
                  </select>
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-orange-400">
                    <Building className="h-4 w-4" />
                  </div>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-orange-400">
                    <svg
                      className="h-4 w-4 fill-current"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M5.29289 8.29289C5.68342 7.90237 6.31658 7.90237 6.70711 8.29289L12 13.5858L17.2929 8.29289C17.6834 7.90237 18.3166 7.90237 18.7071 8.29289C19.0976 8.68342 19.0976 9.31658 18.7071 9.70711L12.7071 15.7071C12.3166 16.0976 11.6834 16.0976 11.2929 15.7071L5.29289 9.70711C4.90237 9.31658 4.90237 8.68342 5.29289 8.29289Z"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-4">
              <label className="mb-1 text-sm text-gray-800 font-medium flex items-center">
                <FileText className="h-3 w-3 mr-1 text-orange-400" /> Remarks
              </label>
              <div className="relative">
                <div className="absolute top-2 left-3 text-orange-400">
                  <FileText className="h-4 w-4" />
                </div>
                <textarea
                  rows={3}
                  placeholder="Type your remarks here..."
                  className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-10 pr-4 text-sm font-medium outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                ></textarea>
              </div>
            </div>

            <div className="flex md:block">
              <button className="flex-1 px-2 flex justify-center items-center gap-2 rounded-lg bg-orange-300 py-2 font-medium text-gray-800 transition hover:bg-orange-400 focus:ring-2 focus:ring-orange-300/50 shadow-md">
                <Send className="h-4 w-4 text-orange-400" />
                Submit Request
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreditRequest;