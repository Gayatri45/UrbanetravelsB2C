import React, { useState, useEffect } from 'react';
import { FaPlane, FaHome, FaUserShield, FaSignOutAlt } from 'react-icons/fa';
import axios from 'axios';

const Header = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [agent, setAgent] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Check local storage for agent data on mount
  useEffect(() => {
    const storedAgent = localStorage.getItem('agent');
    if (storedAgent) {
      setAgent(JSON.parse(storedAgent));
      setIsAuthenticated(true);
    }
  }, []);

  const handleSignOut = async () => {
    try {
      await axios.post('http://localhost:2512/api/logout'); // Optional logout endpoint
      localStorage.removeItem('agent');
      setAgent(null);
      setIsAuthenticated(false);
      window.location.href = '/login';
    } catch (error) {
      console.error('Sign out error:', error);
      localStorage.removeItem('agent');
      setAgent(null);
      setIsAuthenticated(false);
      window.location.href = '/login';
    }
  };

  if (!isAuthenticated && !agent) {
    return (
      <header className="bg-white text-orange-500 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <FaPlane className="h-8 w-8 text-orange-500" />
              <h1 className="text-2xl font-bold tracking-wide">Urbane Travels</h1>
            </div>
            <div>Loading...</div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="bg-white text-orange-500 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <FaPlane className="h-8 w-8 text-orange-500" />
            <h1 className="text-2xl font-bold tracking-wide">Urbane Travels</h1>
          </div>

          <nav className="hidden md:flex items-center space-x-8">
            <a
              href="/"
              className="flex items-center space-x-2 hover:text-orange-200 transition-colors duration-200"
            >
              <FaHome className="h-4 w-4" />
              <span>Home</span>
            </a>
            <a
              href="/agent-dashboard"
              className="flex items-center space-x-2 hover:text-orange-200 transition-colors duration-200"
            >
              <FaUserShield className="h-4 w-4" />
              <span>Agent Dashboard</span>
            </a>
          </nav>

          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <div className="hidden lg:flex items-center space-x-3 bg-white px-4 py-2 rounded-full">
                  <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center border border-gray-300">
                    <span className="text-gray-600">
                      {agent?.contactPersonName?.charAt(0) || 'A'}
                    </span>
                  </div>
                  <div className="text-sm">
                    <div className="font-medium">
                      {agent?.contactPersonName || 'Agent'}
                      <span className="ml-2 text-xs text-orange-600">(Agent)</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleSignOut}
                  className="flex items-center space-x-2 bg-white px-4 py-2 rounded-lg hover:bg-orange-50 transition-colors duration-200"
                >
                  <FaSignOutAlt className="h-4 w-4" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <a href="/login" className="hover:text-orange-200 transition-colors duration-200">
                  Sign In
                </a>
                <a
                  href="/register"
                  className="bg-white text-orange-600 px-4 py-2 rounded-lg hover:bg-orange-50 transition-colors duration-200 font-medium"
                >
                  Register
                </a>
              </div>
            )}

            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-orange-600 transition-colors duration-200"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-orange-400">
            <div className="flex flex-col space-y-3">
              <a
                href="/"
                className="flex items-center space-x-2 hover:text-orange-200 transition-colors duration-200"
              >
                <FaHome className="h-4 w-4" />
                <span>Home</span>
              </a>
              <a
                href="/agent-dashboard"
                className="flex items-center space-x-2 hover:text-orange-200 transition-colors duration-200"
              >
                <FaUserShield className="h-4 w-4" />
                <span>Agent Dashboard</span>
              </a>
              {!isAuthenticated && (
                <>
                  <a
                    href="/login"
                    className="flex items-center space-x-2 hover:text-orange-200 transition-colors duration-200"
                  >
                    <FaUserShield className="h-4 w-4" />
                    <span>Agent Sign In</span>
                  </a>
                  <a
                    href="/register"
                    className="flex items-center space-x-2 hover:text-orange-200 transition-colors duration-200"
                  >
                    <FaUserShield className="h-4 w-4" />
                    <span>Agent Register</span>
                  </a>
                </>
              )}
              {isAuthenticated && (
                <button
                  onClick={handleSignOut}
                  className="flex items-center space-x-2 hover:text-orange-200 transition-colors duration-200"
                >
                  <FaSignOutAlt className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;