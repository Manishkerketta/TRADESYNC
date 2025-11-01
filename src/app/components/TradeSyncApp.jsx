// pages/index.js
'use client'

import { useState, useEffect,useRef } from 'react';
const BACKGROUND_IMAGES = [
  '/Home.jpg', // Assuming this is your current image
  '/A.jpg', // Replace with your actual image paths
  '/B.jpg',
  '/C.jpg',
  '/D.jpg',
  '/E.jpg',
  '/F.jpg',
  '/bridge.jpg',
  // Add as many image paths as you have
];
export default function Home() {
  const [form, setForm] = useState({
    underlying_symbol: 'NIFTY',
    instrument_type: 'CE',
    expiry_date: '2025-11-04',
    strike_price: 26000,
    vwap_date:'',
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [serverAwake, setServerAwake] = useState(false);
  const [accessTokenInput, setAccessTokenInput] = useState('');
//  const [currentImage, setCurrentImage] = useState(BACKGROUND_IMAGES[0]);
// States for background logic
  const [background1, setBackground1] = useState(BACKGROUND_IMAGES[0]);
  const [background2, setBackground2] = useState(BACKGROUND_IMAGES[1 % BACKGROUND_IMAGES.length]); // Start with next image pre-loaded
  const [showBackground1, setShowBackground1] = useState(true);
  const access_token = ''; // Fill your upstox access token here
  const currentImageIndexRef = useRef(0);
  const BASE_URL = 'https://trythonapi.onrender.com';

useEffect(() => {
    // Optional: Preload all images to prevent flickering
    BACKGROUND_IMAGES.forEach(image => {
        new Image().src = image;
    });

    const intervalId = setInterval(() => {
      // FIX 2: Update the index using the ref's current property
      currentImageIndexRef.current = (currentImageIndexRef.current + 1) % BACKGROUND_IMAGES.length;
      const nextImage = BACKGROUND_IMAGES[currentImageIndexRef.current];

      if (showBackground1) {
        // bg1 is visible, set next image to bg2 (the currently hidden layer)
        setBackground2(nextImage);
      } else {
        // bg2 is visible, set next image to bg1 (the currently hidden layer)
        setBackground1(nextImage);
      }

      // Toggle which background is visible to trigger the CSS fade
      setShowBackground1(prev => !prev);
    }, 10000); // 10000 milliseconds = 10 seconds

    return () => clearInterval(intervalId);
  }, [showBackground1]); // Dependency on showBackground1 is correct
  // Handle form input changes
// NEW FUNCTION: Check if the server is awake
async function wakeUpServer() {
    setMessage('Pinging server to wake up. This might take up to 2 minutes...');

    // 1. Setup Timeout (2 minutes = 120000 milliseconds)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 120000); // Set 2-minute timeout

    try {
        const res = await fetch(`${BASE_URL}/`, { signal: controller.signal });

        // Clear the timeout if the request completes successfully before the 2-minute mark
        clearTimeout(timeoutId);

        const json = await res.json();

        if (res.status === 200 && json.status === "success") {
            setServerAwake(true);
            setMessage('Server is awake. Fetching instruments...');
            return true;
        } else {
            setMessage('Error waking up server. Check console for details.');
            console.error("Server wake-up response:", json);
            return false;
        }
    } catch (error) {
        // Handle timeout error or network error
        clearTimeout(timeoutId);

        if (error.name === 'AbortError') {
            setMessage('Server took too long to respond (over 2 minutes). Please try again or check the console.');
            console.error("Server Wakeup Error:", "Request aborted due to 2-minute timeout.");
            return false;
        } else {
            // This is likely a network/CORS error on the initial cold start.
            setMessage(`Server is likely spinning up. Proceeding with main request (Error: ${error.message})`);
            console.error("Server Wakeup Initial Error:", error);
            // We return true to allow the main API call to proceed, as the server
            // might be ready now, having been triggered by this first request.
            return true;
        }
    }
}

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }
function handleTokenChange(e) {
    setAccessTokenInput(e.target.value);
  }
  // Download JSON data utility
  function downloadJSON(data, filename) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

async function fetchVWAPandDownload(key, strike) {
  const url = `https://trythonapi.onrender.com/calculate_vwap?instrument_key=${encodeURIComponent(
    key
  )}&from_date=${form.vwap_date}&to_date=${form.vwap_date}&interval=1&access_token=${access_token}`;

  try {
    const res = await fetch(url);
    if (res.status === 200) {
      const data = await res.json();
      downloadJSON(data, `vwap_${strike}.json`);
      return true; // Download succeeded
    } else {
      console.error(`Failed to fetch VWAP for ${key}, status: ${res.status}`);
      return false; // Download failed
    }
  } catch (err) {
    console.error('Error fetching VWAP for ', key, err);
    return false; // Download failed
  }
}

async function handleSubmit(e) {
  e.preventDefault();
  setLoading(true);
  setMessage('');
  if (!serverAwake) {
      const woke = await wakeUpServer();
      if (!woke) {
          setLoading(false);
          return;
      }
  }
  try {
    const strike = Number(form.strike_price);
    const url = `https://trythonapi.onrender.com/instrument_keys?underlying_symbol=${form.underlying_symbol}&instrument_type=${form.instrument_type}&expiry_date=${form.expiry_date}&strike_price=${strike}`;
    const res = await fetch(url);
    const json = await res.json();

    if (json.count === 0) {
      setMessage('No instrument keys found');
      setLoading(false);
      return;
    }

    let allSuccess = true;
    for (const item of json.data) {
      const success = await fetchVWAPandDownload(item.instrument_key, item.strike_price);
      if (!success) {
        allSuccess = false;
      }
    }

    if (allSuccess) {
      setMessage(`Downloaded VWAP data for ${json.count} instruments.`);
    } else {
      setMessage('Some downloads failed. Please check the console for errors.');
    }
  } catch (error) {
    setMessage('Error: ' + error.message);
  }
  setLoading(false);
}


//  return (
//    <div
//      className="min-h-screen flex flex-col items-center justify-center bg-gray-900 p-4 text-white"
//      style={{
////        backgroundImage: `url('/Home.jpg')`, // Replace with your image URL
//         backgroundImage: `url('${currentImage}')`,
//        backgroundSize: 'cover',
//        backgroundPosition: 'center',
//        backgroundAttachment: 'fixed', // Keeps the background fixed when scrolling
//      }}
//    >
//
//      <h1 className="text-4xl font-bold mb-8">Trade Sync</h1>
//      <form
//        onSubmit={handleSubmit}
//        className="bg-gray-800 p-6 rounded-lg shadow-lg w-full max-w-md space-y-6"
//      >
//      <div>
//                <label className="block font-semibold mb-1 text-gray-300">Upstox Access Token (Optional)</label>
//                <input
//                  name="access_token_input"
//                  type="password" // Use 'password' for better security while typing
//                  value={accessTokenInput}
//                  onChange={handleTokenChange}
//                  className="w-full px-3 py-2 rounded border border-gray-700 bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-red-400"
//                  placeholder="Paste your Upstox temporary access token here"
//                />
//              </div>
//        <div>
//          <label className="block font-semibold mb-1 text-gray-300">Underlying Symbol</label>
//          <input
//            name="underlying_symbol"
//            value={form.underlying_symbol}
//            onChange={handleChange}
//            className="w-full px-3 py-2 rounded border border-gray-700 bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
//            required
//          />
//        </div>
//        <div>
//          <label className="block font-semibold mb-1 text-gray-300">Instrument Type (CE or PE)</label>
//          <input
//            name="instrument_type"
//            value={form.instrument_type}
//            onChange={handleChange}
//            className="w-full px-3 py-2 rounded border border-gray-700 bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
//            required
//            maxLength={2}
//          />
//        </div>
//        <div>
//          <label className="block font-semibold mb-1 text-gray-300">Expiry Date (YYYY-MM-DD)</label>
//          <input
//            name="expiry_date"
//            type="date"
//            value={form.expiry_date}
//            onChange={handleChange}
//            className="w-full px-3 py-2 rounded border border-gray-700 bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
//            required
//          />
//        </div>
//            <div>
//         <label className="block font-semibold mb-1 text-gray-300">VWAP Date (YYYY-MM-DD)</label>
//           <input
//              name="vwap_date"
//          type="date"
//         value={form.vwap_date}
//         onChange={handleChange}
//             className="w-full px-3 py-2 rounded border border-gray-700 bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
//       required
//        />
//</div>
//        <div>
//          <label className="block font-semibold mb-1 text-gray-300">Strike Price</label>
//          <input
//            name="strike_price"
//            type="number"
//            value={form.strike_price}
//            onChange={handleChange}
//            className="w-full px-3 py-2 rounded border border-gray-700 bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
//            required
//          />
//        </div>
//
//        <button
//          type="submit"
//          disabled={loading}
//          className="mt-4 bg-green-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
//        >
//          {loading ? 'Loading...' : 'Fetch & Download VWAP Data'}
//        </button>
//      </form>
//      {message && <p className="mt-4 text-center text-gray-300">{message}</p>}
//    </div>
//  );
//}
return (
    <div className="relative min-h-screen flex flex-col items-center justify-center p-4 text-white overflow-hidden">
      {/* Background Layer 1 */}
      <div
        className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out`}
        style={{
          backgroundImage: `url('${background1}')`,
          backgroundAttachment: 'fixed',
          opacity: showBackground1 ? 1 : 0 // Fade in/out
        }}
      ></div>

      {/* Background Layer 2 */}
      <div
        className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out`}
        style={{
          backgroundImage: `url('${background2}')`,
          backgroundAttachment: 'fixed',
          opacity: showBackground1 ? 0 : 1 // Fade in/out
        }}
      ></div>

      {/* Content (Form and messages) should be above the backgrounds */}
      <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-md">
       <h1 className="text-4xl font-bold mb-8 text-black"></h1>
        <form
          onSubmit={handleSubmit}
          className="bg-gray-800 bg-opacity-90 p-6 rounded-lg shadow-lg w-full space-y-6" // Added bg-opacity-90 for form
        >
          <div>
            <label className="block font-semibold mb-1 text-gray-300">Upstox Access Token (Optional)</label>
            <input
              name="access_token_input"
              type="password"
              value={accessTokenInput}
              onChange={handleTokenChange}
              className="w-full px-3 py-2 rounded border border-gray-700 bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-red-400"
              placeholder="Paste your Upstox temporary access token here"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1 text-gray-300">Underlying Symbol</label>
            <input
              name="underlying_symbol"
              value={form.underlying_symbol}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded border border-gray-700 bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block font-semibold mb-1 text-gray-300">Instrument Type (CE or PE)</label>
            <input
              name="instrument_type"
              value={form.instrument_type}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded border border-gray-700 bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              maxLength={2}
            />
          </div>
          <div>
            <label className="block font-semibold mb-1 text-gray-300">Expiry Date (YYYY-MM-DD)</label>
            <input
              name="expiry_date"
              type="date"
              value={form.expiry_date}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded border border-gray-700 bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block font-semibold mb-1 text-gray-300">VWAP Date (YYYY-MM-DD)</label>
            <input
              name="vwap_date"
              type="date"
              value={form.vwap_date}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded border border-gray-700 bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block font-semibold mb-1 text-gray-300">Strike Price</label>
            <input
              name="strike_price"
              type="number"
              value={form.strike_price}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded border border-gray-700 bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-4 bg-green-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Loading...' : 'Fetch & Download VWAP Data'}
          </button>
        </form>
        {message && <p className="mt-4 text-center text-gray-300">{message}</p>}
      </div>
    </div>
  );
}
