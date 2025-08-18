import { useState } from "react"
import { motion } from "framer-motion"
import { Wallet, CreditCard, Smartphone, Building2, X, Coins, ChevronRight, Lock } from "lucide-react"

const PaymentModal = ({ isOpen, onClose, totalFee, walletBalance, onPay, isSubmitting }) => {
  const [selectedPayment, setSelectedPayment] = useState("wallet")
  const [showWalletDetails, setShowWalletDetails] = useState(false)

  if (!isOpen) return null

  const isSufficientBalance = walletBalance >= totalFee

  const paymentMethods = [
    {
      id: "wallet",
      name: "Wallet",
      icon: Wallet,
      enabled: true,
      description: "Pay using your wallet balance",
    },
    {
      id: "upi",
      name: "UPI",
      icon: Smartphone,
      enabled: false,
      description: "Pay using UPI apps",
    },
    {
      id: "cards",
      name: "Cards",
      icon: CreditCard,
      enabled: false,
      description: "Credit/Debit Cards",
    },
    {
      id: "netbanking",
      name: "Net Banking",
      icon: Building2,
      enabled: false,
      description: "Pay using your bank account",
    },
  ]

  const handlePaymentSelect = (methodId) => {
    if (methodId === "wallet") {
      setSelectedPayment(methodId)
      setShowWalletDetails(true)
    }
  }

  return (
    <div className="fixed inset-0 backdrop-blur-md bg-opacity-60 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
              <Lock className="w-4 h-4 text-white" />
            </div>
            <h2 className="text-xl font-bold text-white">Secure Payment</h2>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col lg:flex-row">
          {/* Left Side - Price Summary */}
          <div className="lg:w-1/3 bg-gradient-to-br from-orange-50 to-orange-100 p-6 border-r border-orange-200">
            <div className="space-y-6">
              {/* Price Summary */}
              <div className="bg-white rounded-xl p-4 shadow-sm border border-orange-200">
                <h3 className="text-sm font-medium text-gray-600 mb-2">Amount to Pay</h3>
                <div className="flex items-center gap-2">
                  <Coins className="w-6 h-6 text-orange-500" />
                  <span className="text-2xl font-bold text-orange-600">₹{totalFee.toLocaleString("en-IN")}</span>
                </div>
              </div>

              {/* Wallet Balance */}
              <div className="bg-white rounded-xl p-4 shadow-sm border border-orange-200">
                <h3 className="text-sm font-medium text-gray-600 mb-2">Your Wallet Balance</h3>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <Coins className="w-5 h-5 text-yellow-500" />
                    <Coins className="w-4 h-4 text-yellow-400 -ml-2" />
                    <Coins className="w-3 h-3 text-yellow-300 -ml-1" />
                  </div>
                  <span className="text-xl font-bold text-gray-800">₹{walletBalance.toLocaleString("en-IN")}</span>
                </div>
                {!isSufficientBalance && (
                  <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-600 text-sm font-medium">Insufficient Balance</p>
                    <p className="text-red-500 text-xs mt-1">
                      Add ₹{(totalFee - walletBalance).toLocaleString("en-IN")} more to proceed
                    </p>
                  </div>
                )}
              </div>

              {/* Security Badge */}
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Lock className="w-3 h-3" />
                <span>Secured by 256-bit SSL encryption</span>
              </div>
            </div>
          </div>

          {/* Right Side - Payment Methods */}
          <div className="lg:w-2/3 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Choose Payment Method</h3>

            <div className="space-y-3 mb-6">
              {paymentMethods.map((method) => {
                const IconComponent = method.icon
                return (
                  <div
                    key={method.id}
                    className={`relative border-2 rounded-xl p-4 transition-all cursor-pointer ${
                      method.enabled
                        ? selectedPayment === method.id
                          ? "border-orange-500 bg-orange-50"
                          : "border-gray-200 hover:border-orange-300 bg-white"
                        : "border-gray-100 bg-gray-50 cursor-not-allowed opacity-60"
                    }`}
                    onClick={() => method.enabled && handlePaymentSelect(method.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                            method.enabled
                              ? selectedPayment === method.id
                                ? "bg-orange-500 text-white"
                                : "bg-gray-100 text-gray-600"
                              : "bg-gray-100 text-gray-400"
                          }`}
                        >
                          <IconComponent className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className={`font-medium ${method.enabled ? "text-gray-800" : "text-gray-400"}`}>
                            {method.name}
                          </h4>
                          <p className={`text-sm ${method.enabled ? "text-gray-500" : "text-gray-400"}`}>
                            {method.description}
                          </p>
                        </div>
                      </div>
                      {method.enabled && (
                        <ChevronRight
                          className={`w-5 h-5 transition-transform ${
                            selectedPayment === method.id ? "rotate-90 text-orange-500" : "text-gray-400"
                          }`}
                        />
                      )}
                      {!method.enabled && (
                        <span className="text-xs bg-gray-200 text-gray-500 px-2 py-1 rounded-full">Coming Soon</span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Wallet Details */}
            {showWalletDetails && selectedPayment === "wallet" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                transition={{ duration: 0.3 }}
                className="bg-gradient-to-r from-orange-50 to-orange-100 rounded-xl p-4 mb-6 border border-orange-200"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                    <Wallet className="w-4 h-4 text-white" />
                  </div>
                  <h4 className="font-semibold text-gray-800">Wallet Payment Details</h4>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Current Balance:</span>
                    <div className="flex items-center gap-1 mt-1">
                      <Coins className="w-4 h-4 text-yellow-500" />
                      <span className="font-semibold text-gray-800">₹{walletBalance.toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-600">Amount to Deduct:</span>
                    <div className="flex items-center gap-1 mt-1">
                      <Coins className="w-4 h-4 text-orange-500" />
                      <span className="font-semibold text-gray-800">₹{totalFee.toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                  {isSufficientBalance && (
                    <div className="col-span-2">
                      <span className="text-gray-600">Remaining Balance:</span>
                      <div className="flex items-center gap-1 mt-1">
                        <Coins className="w-4 h-4 text-green-500" />
                        <span className="font-semibold text-green-600">
                          ₹{(walletBalance - totalFee).toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4 border-t border-gray-200">
              <button
                onClick={onClose}
                className="flex-1 bg-gray-100 text-gray-700 py-3 px-6 rounded-xl font-medium hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={onPay}
                disabled={!isSufficientBalance || isSubmitting || selectedPayment !== "wallet"}
                className={`flex-1 py-3 px-6 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${
                  !isSufficientBalance || isSubmitting || selectedPayment !== "wallet"
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700 shadow-lg hover:shadow-xl"
                }`}
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    Pay Now
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default PaymentModal