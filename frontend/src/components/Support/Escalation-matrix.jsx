import { Phone, Mail, Shield, CreditCard, HelpCircle, Users, Contact2 } from "lucide-react";

const EscalationMatrix = () => {
  const data = [
    { 
      supportType: "Technical", 
      email: "techsupport@example.com", 
      phone: "+1 800 123 4567",
      icon: <Shield className="h-4 w-4" />
    },
    { 
      supportType: "Billing", 
      email: "billing@example.com", 
      phone: "+1 800 234 5678",
      icon: <CreditCard className="h-4 w-4" />
    },
    { 
      supportType: "Customer Care", 
      email: "customercare@example.com", 
      phone: "+1 800 345 6789",
      icon: <HelpCircle className="h-4 w-4" />
    },
    { 
      supportType: "HR", 
      email: "hr@example.com", 
      phone: "+1 800 456 7890",
      icon: <Users className="h-4 w-4" />
    },
  ];

  return (
    <div className="p-4 md:p-6">
      <div className="flex items-center mb-4">
        <div className="p-2 bg-orange-300 rounded-full text-gray-800 shadow-md mr-3">
          <Contact2 size={20} className="text-orange-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight leading-tight">
            Escalation Matrix
          </h1>
          <p className="text-sm text-gray-600">
            Contact information for support
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 bg-gray-100 shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg">
        <div className="bg-gray-200 py-3 px-4">
          <h3 className="text-base font-semibold text-gray-800 flex items-center">
            Support Departments
          </h3>
        </div>

        <div className="hidden md:grid md:grid-cols-12 border-b border-gray-200 py-2 px-4 bg-gray-200">
          <div className="col-span-4 font-medium text-gray-800 text-sm">Support Type</div>
          <div className="col-span-4 font-medium text-gray-800 text-sm flex items-center">
            <Mail className="h-4 w-4 mr-2 text-orange-400" />
            Email
          </div>
          <div className="col-span-4 font-medium text-gray-800 text-sm flex items-center">
            <Phone className="h-4 w-4 mr-2 text-orange-400" />
            Phone
          </div>
        </div>

        {data.map((item, index) => (
          <div
            key={index}
            className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <div className="hidden md:grid md:grid-cols-12 py-3 px-4">
              <div className="col-span-4 text-gray-800 flex items-center">
                <div className="bg-orange-300 p-1.5 rounded-full mr-2 text-gray-800">
                  {item.icon}
                </div>
                <span className="font-medium text-sm">{item.supportType}</span>
              </div>
              <div className="col-span-4 text-gray-600 flex items-center text-sm">
                <a href={`mailto:${item.email}`} className="hover:text-orange-400 transition-colors truncate">
                  {item.email}
                </a>
              </div>
              <div className="col-span-4 text-gray-600 flex items-center text-sm">
                <a href={`tel:${item.phone.replace(/\s+/g, '')}`} className="hover:text-orange-400 transition-colors">
                  {item.phone}
                </a>
              </div>
            </div>

            <div className="block md:hidden p-3">
              <div className="flex items-center mb-2">
                <div className="bg-orange-300 p-1.5 rounded-full mr-2 text-gray-800">
                  {item.icon}
                </div>
                <span className="font-medium text-gray-800 text-sm">{item.supportType}</span>
              </div>
              
              <div className="pl-8 space-y-1">
                <div className="flex items-center text-xs">
                  <Mail className="h-4 w-4 mr-2 text-orange-400" />
                  <a href={`mailto:${item.email}`} className="text-gray-600 hover:text-orange-400 transition-colors break-all">
                    {item.email}
                  </a>
                </div>
                
                <div className="flex items-center text-xs">
                  <Phone className="h-4 w-4 mr-2 text-orange-400" />
                  <a href={`tel:${item.phone.replace(/\s+/g, '')}`} className="text-gray-600 hover:text-orange-400 transition-colors">
                    {item.phone}
                  </a>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EscalationMatrix;