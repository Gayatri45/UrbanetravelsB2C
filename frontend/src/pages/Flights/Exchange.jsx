import React, { useState } from "react";
import { Plane, Search, Shield, CheckCircle } from "lucide-react";

function Exchange() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [ticketNumber, setTicketNumber] = useState("");
  const [locatorCode, setLocatorCode] = useState("");
  const [inputType, setInputType] = useState("ticket"); // Track input type: 'ticket' or 'locator'
  const [tokenPreview, setTokenPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchResult, setSearchResult] = useState(null);

  const handleAuthenticate = async () => {
    setLoading(true);
    setError("");
    setIsAuthenticated(false);
    setTokenPreview("");
    setSearchResult(null);

    try {
      const response = await fetch("http://localhost:1125/api/exchange/authenticate", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Frontend: Received response:", data);

      if (data.status === "success") {
        setIsAuthenticated(true);
        setTokenPreview(data.tokenPreview);
        console.log("Frontend: Authentication successful, token preview:", data.tokenPreview);
      } else {
        throw new Error(data.error || "Authentication failed");
      }
    } catch (err) {
      const errorMessage = err.message || "Unknown error";
      setError(`Failed to authenticate: ${errorMessage}`);
      console.error("Frontend: Authentication error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    setLoading(true);
    setError("");
    setSearchResult(null);

    try {
      const value = inputType === "ticket" ? ticketNumber.replace("-", "") : locatorCode;

      console.log(value)
      console.log(inputType)
      const endpoint = `http://localhost:1125/api/exchange/eligibility/${value}?type=${inputType}`;
      const response = await fetch(endpoint, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Frontend: Eligibility response:", data);

      if (data.status === "success") {
        setSearchResult(data);
        console.log("Frontend: Eligibility check successful", data);
      } else {
        throw new Error(data.error || "Eligibility check failed");
      }
    } catch (err) {
      const errorMessage = err.message || "Unknown error";
      setError(`Eligibility check failed: ${errorMessage}`);
      console.error("Frontend: Eligibility check error:", err);
    } finally {
      setLoading(false);
    }
  };

  const isValidInput = () => {
    if (inputType === "ticket") {
      const ticketPattern = /(^\d{13}$)|(^\d{3}-\d{10}$)/;
      return ticketPattern.test(ticketNumber);
    } else {
      const locatorPattern = /^[A-Z0-9]{6}$/;
      return locatorPattern.test(locatorCode);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="pt-8 pb-4">
        <div className="text-center">
          <div className="inline-block bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
            About Flight Exchange
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold text-blue-600 mb-6 leading-tight">
            Simplifying flight changes for millions
          </h1>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed mb-8">
            Our intuitive, powerful flight exchange platform helps you modify bookings, find better deals, manage your
            travel plans, and make changes faster.
          </p>
        </div>

        {/* Main Card */}
        <div className="max-w-md mx-auto">
          <div className="bg-white rounded-2xl border border-gray-200 p-8">
            {!isAuthenticated ? (
              <div className="text-center">
                <div className="mb-6">
                  <Shield className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-slate-800 mb-2">Secure Exchange</h2>
                  <p className="text-slate-600">Get authenticated access to modify your flight booking</p>
                </div>
                <button
                  onClick={handleAuthenticate}
                  disabled={loading}
                  className="w-full py-4 px-6 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all duration-200 transform hover:scale-[1.02] disabled:bg-blue-400 disabled:cursor-not-allowed disabled:transform-none shadow-lg"
                >
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Authenticating...
                    </div>
                  ) : (
                    "Start Exchange Process"
                  )}
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Success Message */}
                <div className="text-center">
                  <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-slate-800 mb-2">Authentication Successful</h2>
                  <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                    <p className="text-sm font-medium text-green-800 mb-2">Your secure access token:</p>
                    <p className="text-sm font-mono bg-white p-3 rounded-lg border text-green-700 break-all">
                      {tokenPreview}
                    </p>
                  </div>
                </div>

                {/* Input Selection */}
                <div className="space-y-4">
                  <div className="flex justify-center space-x-4">
                    <button
                      onClick={() => setInputType("ticket")}
                      className={`py-2 px-4 rounded-xl font-semibold ${
                        inputType === "ticket" ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      Ticket Number
                    </button>
                    <button
                      onClick={() => setInputType("locator")}
                      className={`py-2 px-4 rounded-xl font-semibold ${
                        inputType === "locator" ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      Locator Code
                    </button>
                  </div>

                  {/* Input Field */}
                  <div>
                    <label
                      htmlFor={inputType === "ticket" ? "ticketNumber" : "locatorCode"}
                      className="block text-sm font-semibold text-slate-700 mb-2"
                    >
                      Enter Your {inputType === "ticket" ? "Ticket Number" : "Locator Code"}
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        id={inputType === "ticket" ? "ticketNumber" : "locatorCode"}
                        value={inputType === "ticket" ? ticketNumber : locatorCode}
                        onChange={(e) =>
                          inputType === "ticket"
                            ? setTicketNumber(e.target.value)
                            : setLocatorCode(e.target.value)
                        }
                        placeholder={
                          inputType === "ticket" ? "e.g., 6072862982254" : "e.g., RJ28B1"
                        }
                        className="w-full p-4 pr-12 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-lg"
                      />
                      <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                    </div>
                    {(inputType === "ticket" && ticketNumber && !isValidInput()) ||
                    (inputType === "locator" && locatorCode && !isValidInput()) ? (
                      <p className="text-sm text-amber-600 mt-2">
                        Please enter a valid {inputType === "ticket" ? "ticket number (e.g., 6072862982254 or 123-4567890123)" : "locator code (e.g., RJ28B1)"}
                      </p>
                    ) : null}
                  </div>

                  <button
                    onClick={handleSearch}
                    disabled={loading || !isValidInput()}
                    className="w-full py-4 px-6 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-all duration-200 transform hover:scale-[1.02] disabled:bg-slate-300 disabled:cursor-not-allowed disabled:transform-none shadow-lg"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                        Checking Eligibility...
                      </div>
                    ) : (
                      "Check Eligibility"
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Search Results */}
            {searchResult && (
              <div className="mt-8 p-6 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center mb-4">
                  <CheckCircle className="w-6 h-6 text-green-600 mr-2" />
                  <h3 className="text-lg font-bold text-slate-800">Eligibility Result</h3>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-slate-600">
                      {inputType === "ticket" ? "Ticket Number" : "Locator Code"}:
                    </span>
                    <span className="text-sm font-mono text-slate-800">
                      {inputType === "ticket" ? ticketNumber : locatorCode}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-slate-600">Eligibility Status:</span>
                    <span
                      className={`text-sm font-semibold ${
                        searchResult.isEligible ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {searchResult.isEligible ? "Eligible for Exchange" : "Not Eligible for Exchange"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-slate-600">Details:</span>
                    <span className="text-sm font-mono text-slate-800">
                      {JSON.stringify(searchResult.data, null, 2)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Error Display */}
            {error && (
              <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-red-700 text-center font-medium">{error}</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-16 pb-12">
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            The trusted flight exchange solution for everyone, from individual travelers to enterprise travel management
          </p>
        </div>
      </div>
    </div>
  );
}

export default Exchange;