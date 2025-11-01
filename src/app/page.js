'use client'

import { useState } from 'react';
// FIX: Changed the import to a relative path ('./TradeSyncApp.jsx')
// to correctly resolve the module regardless of the virtual directory structure.
import TradeSyncApp from "./components/TradeSyncApp";

// --- Hardcoded Credentials ---
const HARDCODED_USERNAME = 'admin';
const HARDCODED_PASSWORD = 'WWE@00';

// --- Main Export Component (Handles Login State) ---
export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');

    // Authentication Logic (Hardcoded)
    if (username === HARDCODED_USERNAME && password === HARDCODED_PASSWORD) {
      setIsLoggedIn(true); // "Redirects" to TradeSyncMainApp component
    } else {
      setError('Invalid credentials');
    }
  };

  // If logged in, render the main application
  if (isLoggedIn) {
    return <TradeSyncApp/>;
  }

  // Otherwise, display the Landing Page View
  return (
    <div className="min-h-screen bg-gray-900 flex flex-col md:flex-row text-white font-sans">

      {/* Left Side: Marketing/Welcome Section */}
      <div className="md:w-1/2 flex items-center justify-center p-8 relative overflow-hidden bg-cover bg-center"
           style={{ backgroundImage: `url('/F.jpg')` }}>

          <div className="absolute inset-0 bg-blue-900 opacity-60 backdrop-blur-sm"></div>

          <div className="relative z-10 text-center space-y-6">
              <h1 className="text-6xl font-extrabold tracking-tight drop-shadow-xl animate-pulse">
                  Welcome to TradeSync
              </h1>
              <p className="text-xl font-light max-w-md mx-auto italic text-gray-200">
                  Your dedicated tool for precision trading data extraction and analysis.
              </p>
              <div className="mt-8">
                  <span className="inline-block px-4 py-2 bg-blue-400 text-gray-900 rounded-full text-sm font-semibold shadow-lg">
                      Start syncing your data today!
                  </span>
              </div>
          </div>
      </div>

      {/* Right Side: Login Form */}
      <div className="md:w-1/2 flex items-center justify-center p-8 bg-gray-900">
        <div className="w-full max-w-sm bg-gray-800 p-8 rounded-xl shadow-2xl border border-blue-700">
          <h2 className="text-3xl font-bold mb-6 text-center text-blue-400">
            Member Login
          </h2>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1" htmlFor="username">
                Username
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-150"
                placeholder="Enter username"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-150"
                placeholder="Enter password"
                required
              />
            </div>

            <p className="text-xs text-gray-400 pt-2">

            </p>

            {error && (
              <p className="text-sm font-medium text-red-400 bg-red-900 bg-opacity-30 p-2 rounded-lg text-center">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg shadow-lg transition duration-300 ease-in-out transform hover:scale-[1.01]"
            >
              Login
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}