import React from 'react';

export default function SpecialOffers() {
  const offers = [
    {
      id: 1,
      title: "Rs 100 OFF Your First Hotel Booking",
      description: "New users get Rs 100 off their first hotel booking. Use code FIRSTSTAY at checkout.",
      isFeatured: true,
      bgImage: "linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url('https://images.unsplash.com/photo-1618773928121-c32242e63f39?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')",
    },
    {
      id: 2,
      title: "20% OFF Weekend Getaways",
      description: "Book your weekend escape and save 20% on selected properties.",
      bgImage: "linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)), url('https://images.unsplash.com/photo-1468413253725-0d5181091126?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')",
    },
    {
      id: 3,
      title: "Free Airport Transfer",
      description: "Book 3+ nights and get complimentary airport pickup and drop.",
      bgImage: "linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)), url('https://images.unsplash.com/photo-1495320520040-44186a20c601?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')",
    },
    {
      id: 4,
      title: "Family Package Discount",
      description: "15% off on family rooms and complimentary breakfast for kids under 12.",
      isWide: true,
      bgImage: "linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)), url('https://images.unsplash.com/photo-1540541338287-41700207dee6?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80')",
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-12">
        <h2 className="text-4xl md:text-5xl font-bold text-gray-700 mb-3">Special <span className='text-orange-500'>Offers</span></h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">Discover exclusive deals to make your next stay even more special</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-4">
        {offers.map((offer) => (
          <div 
            key={offer.id}
            className={`
              rounded-2xl overflow-hidden shadow-xl transition-all duration-300 hover:shadow-2xl hover:-translate-y-2
              ${offer.isFeatured ? 'lg:col-span-2 lg:row-span-2 h-full' : ''}
              ${offer.isWide ? 'lg:col-span-2' : ''}
              relative group border-2 border-orange-100
            `}
            style={{
              backgroundImage: offer.bgImage,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          >
            <div className="absolute inset-0group-hover:bg-orange-600/20 transition-all duration-500"></div>
            <div className="relative p-6 h-full flex flex-col justify-between text-white">
              <div>
                <h3 className={`font-bold mb-3 ${offer.isFeatured ? 'text-3xl mt-10' : 'text-2xl'} leading-tight text-white drop-shadow-md`}>{offer.title}</h3>
                <p className={`${offer.isFeatured ? 'text-lg' : 'text-base'} opacity-90 text-orange-50 drop-shadow-md`}>{offer.description}</p>
              </div>
              <div className="mt-4">
                <button className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-500 hover:to-orange-600 text-white font-semibold py-2 px-6 rounded-lg transition-all duration-300 transform group-hover:scale-105 shadow-lg hover:shadow-xl flex items-center cursor-pointer">
                  {offer.isFeatured ? 'Claim Now' : 'View Details'}
                  <span className="ml-2 group-hover:translate-x-1 transition-transform duration-300">→</span>
                </button>
              </div>
            </div>
            
            {offer.isFeatured && (
              <div className="absolute top-4 right-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white text-sm font-bold px-3 py-1 rounded-full shadow-md">
                Featured
              </div>
            )}
            
            {offer.isWide && (
              <div className="absolute bottom-4 right-4 bg-orange-500/90 text-white text-xs font-bold px-2 py-1 rounded-full">
                Limited Time Offer
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}