import { Landmark, Building2, Mail, Phone, ChevronDown, Banknote, Wallet, Shield } from "lucide-react";

const DepositUpdate = () => {
  return (
    <div className="p-4 md:p-6">
      <div className="flex items-center mb-4">
        <div className="p-2 bg-orange-300 rounded-full text-gray-800 shadow-md mr-3">
          <Landmark size={20} className="text-orange-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight leading-tight">
            Deposit Update
          </h1>
          <p className="text-sm text-gray-600">
            Update deposit information here
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 bg-gray-100 shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg">
        <div className="bg-gray-200 py-3 px-4">
          <div className="flex items-center">
            <Wallet className="h-4 w-4 text-orange-400 mr-2" />
            <h3 className="text-base font-semibold text-gray-800">
              Deposit Information
            </h3>
          </div>
          <p className="text-gray-600 text-xs mt-1 flex items-center">
            <Shield className="h-3 w-3 mr-1 text-orange-400" /> 
            Secure deposit processing
          </p>
        </div>

        <form action="#">
          <div className="p-4">
            <div className="mb-4 flex flex-col gap-4 sm:flex-row">
              <div className="w-full sm:w-1/2">
                <label className="mb-1 text-gray-800 font-medium flex items-center text-sm">
                  <Building2 className="h-4 w-4 mr-1 text-orange-400" /> Agency Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <Building2 className="h-4 w-4 text-orange-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Enter Agency Name"
                    className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-10 pr-4 font-medium outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                  />
                </div>
              </div>

              <div className="w-full sm:w-1/2">
                <label className="mb-1 text-gray-800 font-medium flex items-center text-sm">
                  <Building2 className="h-4 w-4 mr-1 text-orange-400" /> Agency Code
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <Building2 className="h-4 w-4 text-orange-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Enter Agency Code"
                    className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-10 pr-4 font-medium outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                  />
                </div>
              </div>
            </div>

            <div className="mb-4 flex flex-col gap-4 sm:flex-row">
              <div className="w-full sm:w-1/2">
                <label className="mb-1 text-gray-800 font-medium flex items-center text-sm">
                  <Mail className="h-4 w-4 mr-1 text-orange-400" /> Email <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <Mail className="h-4 w-4 text-orange-400" />
                  </div>
                  <input
                    type="email"
                    placeholder="Enter Email"
                    className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-10 pr-4 font-medium outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                    required
                  />
                </div>
              </div>

              <div className="w-full sm:w-1/2">
                <label className="mb-1 text-gray-800 font-medium flex items-center text-sm">
                  <Phone className="h-4 w-4 mr-1 text-orange-400" /> Contact No.
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <Phone className="h-4 w-4 text-orange-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Enter Contact No."
                    className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-10 pr-4 font-medium outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                  />
                </div>
              </div>
            </div>

            <div className="mb-4 flex flex-col gap-4 sm:flex-row">
              <div className="w-full sm:w-1/2">
                <label className="mb-1 text-gray-800 font-medium flex items-center text-sm">
                  <Wallet className="h-4 w-4 mr-1 text-orange-400" /> Deposit To
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <ChevronDown className="h-4 w-4 text-orange-400" />
                  </div>
                  <select className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-4 pr-10 font-medium outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50 appearance-none">
                    <option value="">Urbane Travels</option>
                  </select>
                </div>
              </div>

              <div className="w-full sm:w-1/2">
                <label className="mb-1 text-gray-800 font-medium flex items-center text-sm">
                  <Wallet className="h-4 w-4 mr-1 text-orange-400" /> Type Of Deposit
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <ChevronDown className="h-4 w-4 text-orange-400" />
                  </div>
                  <select className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-4 pr-10 font-medium outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50 appearance-none">
                    <option value="">-----------------</option>
                    <option>Cheque</option>
                    <option>Online Transfer</option>
                    <option>Others</option>
                  </select>
                </div>
              </div>
            </div>

            <button className="flex w-full sm:w-auto items-center justify-center rounded-lg bg-orange-300 py-2 px-4 font-medium text-gray-800 hover:bg-orange-400 transition duration-300 shadow-md focus:ring-2 focus:ring-orange-300/50">
              <Banknote className="h-4 w-4 mr-2 text-orange-400" />
              Submit Deposit Update
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DepositUpdate;