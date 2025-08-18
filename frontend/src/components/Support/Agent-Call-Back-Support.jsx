import { Phone, Mail, Building, FileCode, MessageSquare, Send, Hash } from 'lucide-react';

const AgentCallBackSupport = () => {
  return (
    <div className="p-4 md:p-6">
      <div className="flex items-center mb-4">
        <div className="p-2 bg-orange-300 rounded-full text-gray-800 shadow-md mr-3">
          <Phone size={20} className="text-orange-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Agent Call Back Support</h1>
          <p className="text-sm text-gray-600">Fill out the form below and our team will get back to you shortly</p>
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 bg-gray-100 shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg">
        <div className="bg-gray-200 py-3 px-4">
          <div className="flex items-center space-x-2">
            <MessageSquare className="text-orange-400" size={16} />
            <h3 className="text-base font-semibold text-gray-800">Support Request Form</h3>
          </div>
        </div>

        <form className="p-4">
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-gray-800 mb-1 flex items-center gap-1">
                  <Building size={14} className="text-orange-400" /> Agency Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Enter Agency Name"
                    className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-4 text-gray-800 text-sm outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                  />
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <Building className="h-4 w-4 text-orange-400" />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-800 mb-1 flex items-center gap-1">
                  <Hash size={14} className="text-orange-400" /> Agency Code
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Enter Agency Code"
                    className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-4 text-gray-800 text-sm outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                  />
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <Hash className="h-4 w-4 text-orange-400" />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-gray-800 mb-1 flex items-center gap-1">
                  <Mail size={14} className="text-orange-400" /> Email <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="email"
                    placeholder="Enter Email"
                    className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-4 text-gray-800 text-sm outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                  />
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <Mail className="h-4 w-4 text-orange-400" />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-800 mb-1 flex items-center gap-1">
                  <Phone size={14} className="text-orange-400" /> Contact No.
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Enter Contact No."
                    className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-4 text-gray-800 text-sm outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                  />
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <Phone className="h-4 w-4 text-orange-400" />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-800 mb-1 flex items-center gap-1">
                <FileCode size={14} className="text-orange-400" /> Subject
              </label>
              <div className="relative">
                <select className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-10 text-gray-800 text-sm outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50 appearance-none">
                  <option value="">Type your subject</option>
                  <option value="technical">Technical Issue</option>
                  <option value="billing">Billing Inquiry</option>
                  <option value="account">Account Support</option>
                  <option value="other">Other</option>
                </select>
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <FileCode className="h-4 w-4 text-orange-400" />
                </div>
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <svg className="h-4 w-4 text-orange-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-800 mb-1 flex items-center gap-1">
                <MessageSquare size={14} className="text-orange-400" /> Remarks
              </label>
              <div className="relative">
                <textarea
                  rows={3}
                  placeholder="Type your remark"
                  className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-4 text-gray-800 text-sm outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                ></textarea>
                <div className="absolute top-2 left-0 flex items-start pl-3 pointer-events-none">
                  <MessageSquare className="h-4 w-4 text-orange-400" />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full md:w-auto px-6 py-2 rounded-lg bg-orange-300 text-gray-800 font-medium shadow-md transition-all duration-300 hover:bg-orange-400 hover:shadow-lg focus:ring-2 focus:ring-orange-300/50 flex items-center justify-center space-x-2"
              >
                <Send size={16} className="text-orange-400" />
                <span>Send Message</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AgentCallBackSupport;