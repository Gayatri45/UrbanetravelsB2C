import { useState } from 'react';
import Breadcrumb from '../Breadcrumb';
import { 
  CreditCard, 
  User, 
  Lock, 
  Shield, 
  CheckCircle, 
  PlusCircle,
  ChevronDown, 
  CheckCircle as CheckCircleIcon,
  Trash2 as TrashIcon,
  CreditCard as CreditCardIcon
} from 'lucide-react';

const CreditDebitCard = () => {
  const [cardNumber, setCardNumber] = useState('');
  const [cardholderName, setCardholderName] = useState('');
  const [expiryMonth, setExpiryMonth] = useState('');
  const [expiryYear, setExpiryYear] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardType, setCardType] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [savedCards, setSavedCards] = useState([
    {
      id: '1',
      number: '•••• 4455',
      holder: 'Gautam Chabbra',
      expiryMonth: '11',
      expiryYear: '28',
      type: 'Visa',
      isDefault: true,
      addedDate: 'Apr 12, 2025'
    },
    {
      id: '2',
      number: '•••• 2233',
      holder: 'Gautam Chabbra',
      expiryMonth: '05',
      expiryYear: '26',
      type: 'Mastercard',
      isDefault: false,
      addedDate: 'Mar 15, 2024'
    }
  ]);

  const formatCardNumber = (value) => {
    const digits = value.replace(/\D/g, '');
    const groups = [];
    for (let i = 0; i < digits.length && i < 16; i += 4) {
      groups.push(digits.slice(i, i + 4));
    }
    return groups.join(' ');
  };

  const handleCardNumberChange = (e) => {
    const formatted = formatCardNumber(e.target.value);
    setCardNumber(formatted);
    
    const firstDigit = e.target.value.replace(/\D/g, '').charAt(0);
    if (firstDigit === '4') setCardType('Visa');
    else if (firstDigit === '5') setCardType('Mastercard');
    else if (firstDigit === '3') setCardType('Amex');
    else if (firstDigit === '6') setCardType('Discover');
    else setCardType('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    setTimeout(() => {
      const lastFour = cardNumber.slice(-4).padStart(4, '•');
      const newCard = {
        id: Date.now().toString(),
        number: `•••• ${lastFour}`,
        holder: cardholderName,
        expiryMonth,
        expiryYear,
        type: cardType || 'Unknown',
        isDefault: savedCards.length === 0,
        addedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
      };
      
      setSavedCards([...savedCards, newCard]);
      resetForm();
      setIsSubmitting(false);
    }, 1500);
  };

  const resetForm = () => {
    setCardNumber('');
    setCardholderName('');
    setExpiryMonth('');
    setExpiryYear('');
    setCvv('');
    setCardType('');
  };

  const deleteCard = (id) => {
    if (savedCards.find(card => card.id === id)?.isDefault) {
      alert('Cannot delete default card. Please set another card as default first.');
      return;
    }
    setSavedCards(savedCards.filter(card => card.id !== id));
  };

  const setDefaultCard = (id) => {
    setSavedCards(savedCards.map(card => ({
      ...card,
      isDefault: card.id === id
    })));
  };

  const CardBrandIcon = () => {
    if (!cardType) return null;
    
    return (
      <div className="absolute top-3 right-3 bg-orange-300 px-2 py-1 rounded-full">
        <span className="font-medium text-xs text-gray-800">{cardType}</span>
      </div>
    );
  };

  const getCardBackground = () => {
    return 'bg-gray-200';
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 p-4 md:p-6">
        <div className="flex flex-col">
          <div className="bg-gray-100 rounded-lg border border-gray-200 shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg">
            <div className="bg-gray-200 py-3 px-4">
              <h3 className="flex items-center gap-2 text-base font-semibold text-gray-800">
                <PlusCircle size={16} className="text-orange-400" />
                Add Payment Method
              </h3>
            </div>
            
            <div className="p-4">
              <div 
                className={`mb-4 relative h-40 rounded-lg ${getCardBackground()} shadow-md overflow-hidden transition-all duration-300 hover:scale-[1.02]`}
              >
                <div className="absolute inset-0 bg-gray-100/50 rounded-lg">
                  <div className="absolute top-3 left-3">
                    <div className="w-8 h-6 bg-yellow-300/70 rounded-md flex items-center justify-center">
                      <div className="w-6 h-4 border border-yellow-500/40 rounded"></div>
                    </div>
                  </div>
                  
                  <CardBrandIcon />
                  
                  <div className="absolute bottom-0 left-0 w-full p-3 text-gray-800">
                    <div className="mb-4">
                      <p className="text-xs font-light text-gray-600 mb-1">Card Number</p>
                      <p className="font-mono text-base tracking-wider">
                        {cardNumber || '•••• •••• •••• ••••'}
                      </p>
                    </div>
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-xs font-light text-gray-600 mb-1">Card Holder</p>
                        <p className="font-medium text-sm tracking-wide">
                          {cardholderName || 'YOUR NAME'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-light text-gray-600 mb-1">Expires</p>
                        <p className="font-medium text-sm">
                          {expiryMonth || 'MM'}/{expiryYear || 'YY'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-800">
                    Card Number
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="1234 5678 9012 3456"
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      maxLength={19}
                      className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-3 pr-10 text-gray-800 outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                      required
                    />
                    <CreditCard className="absolute top-1/2 right-3 -translate-y-1/2 text-orange-400" size={16} />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-800">
                    Card Holder Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Enter card holder name"
                      value={cardholderName}
                      onChange={(e) => setCardholderName(e.target.value.toUpperCase())}
                      className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-3 pr-10 text-gray-800 outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                      required
                    />
                    <User className="absolute top-1/2 right-3 -translate-y-1/2 text-orange-400" size={16} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-800">
                      Expiry Month
                    </label>
                    <div className="relative">
                      <select 
                        className="w-full appearance-none rounded-lg border border-gray-200 bg-white py-2 pl-3 pr-10 text-gray-800 outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                        value={expiryMonth}
                        onChange={(e) => setExpiryMonth(e.target.value)}
                        required
                      >
                        <option value="">MM</option>
                        {[...Array(12)].map((_, i) => {
                          const month = (i + 1).toString().padStart(2, '0');
                          return <option key={month} value={month}>{month}</option>;
                        })}
                      </select>
                      <ChevronDown className="absolute top-1/2 right-3 -translate-y-1/2 text-orange-400" size={16} />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-800">
                      Expiry Year
                    </label>
                    <div className="relative">
                      <select 
                        className="w-full appearance-none rounded-lg border border-gray-200 bg-white py-2 pl-3 pr-10 text-gray-800 outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                        value={expiryYear}
                        onChange={(e) => setExpiryYear(e.target.value)}
                        required
                      >
                        <option value="">YY</option>
                        {[...Array(10)].map((_, i) => {
                          const year = (new Date().getFullYear() + i).toString().slice(-2);
                          return <option key={year} value={year}>{year}</option>;
                        })}
                      </select>
                      <ChevronDown className="absolute top-1/2 right-3 -translate-y-1/2 text-orange-400" size={16} />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-800">
                      CVV
                    </label>
                    <div className="relative">
                      <input
                        type="password"
                        placeholder="123"
                        maxLength={4}
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value)}
                        className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-3 pr-10 text-gray-800 outline-none transition hover:border-gray-300 focus:ring-2 focus:ring-orange-300/50"
                        required
                      />
                      <Lock className="absolute top-1/2 right-3 -translate-y-1/2 text-orange-400" size={16} />
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center text-xs text-gray-600">
                  <Shield size={16} className="mr-2 text-orange-400" />
                  Your payment information is secured with encryption
                </div>
                
                <button 
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-300 py-2 font-medium text-gray-800 transition hover:bg-orange-400 focus:ring-2 focus:ring-orange-300/50 shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-gray-800" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Processing...
                    </>
                  ) : (
                    <>
                      <CheckCircle size={16} />
                      Save Card
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="flex flex-col">
          <div className="bg-gray-100 rounded-lg border border-gray-200 shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg">
            <div className="bg-gray-200 py-3 px-4">
              <h3 className="flex items-center gap-2 text-base font-semibold text-gray-800">
                <CreditCard size={16} className="text-orange-400" />
                Your Saved Cards
                <span className="ml-auto text-xs bg-white text-gray-800 px-2 py-1 rounded-full">
                  {savedCards.length} cards
                </span>
              </h3>
            </div>
            
            <div className="p-4">
              {savedCards.length === 0 ? (
                <div className="py-6 text-center">
                  <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-gray-200">
                    <CreditCardIcon size={18} className="text-orange-400" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-800 mb-1">No saved cards</h4>
                  <p className="text-xs text-gray-600">Add a card to get started</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {savedCards.map((card) => (
                    <div 
                      key={card.id}
                      className={`rounded-lg border ${card.isDefault ? 'border-orange-300' : 'border-gray-200'} bg-white shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden`}
                    >
                      <div className="relative p-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2">
                            <div className={`flex-shrink-0 rounded-lg ${card.isDefault ? 'bg-orange-300 text-gray-800' : 'bg-gray-200 text-orange-400'} p-2 shadow-sm`}>
                              <CreditCardIcon size={16} />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                                {card.type} {card.number}
                                {card.isDefault && (
                                  <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-orange-300 text-gray-800 font-medium">
                                    <CheckCircleIcon size={12} /> Default
                                  </span>
                                )}
                              </p>
                              <p className="text-xs text-gray-600 mt-1">
                                Expires {card.expiryMonth}/{card.expiryYear} • Added {card.addedDate}
                              </p>
                              <p className="text-sm text-gray-800 mt-1">
                                {card.holder}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <button 
                              onClick={() => setDefaultCard(card.id)}
                              className={`rounded-lg p-1.5 ${card.isDefault ? 'text-gray-600 bg-gray-100' : 'text-orange-400 hover:bg-orange-300 hover:text-gray-800'}`}
                              disabled={card.isDefault}
                              title={card.isDefault ? 'Current default card' : 'Set as default'}
                            >
                              <CheckCircleIcon size={16} />
                            </button>
                            <button 
                              onClick={() => deleteCard(card.id)}
                              className="rounded-lg p-1.5 text-orange-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                              title="Delete card"
                            >
                              <TrashIcon size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              <div className="mt-4 p-3 bg-gray-200 rounded-lg border border-gray-200">
                <div className="flex items-start gap-2">
                  <Shield size={16} className="text-orange-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <h5 className="text-sm font-semibold text-gray-800 mb-1">
                      Your cards are securely stored
                    </h5>
                    <p className="text-xs text-gray-600">
                      We use industry-standard encryption to protect your payment information. Your full card details are never stored on our servers.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CreditDebitCard;