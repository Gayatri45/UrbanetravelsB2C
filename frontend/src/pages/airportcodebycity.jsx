import React, { useState } from 'react';
import { airportsCodeByCity } from '../api/api';

const AirportSearch = () => {
  const [query, setQuery] = useState('');
  const [airports, setAirports] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedAirport, setSelectedAirport] = useState(null);

  const handleKeyUp = async (e) => {
    const value = e.target.value.trim();
    setQuery(value);
    setSelectedAirport(null);

    if (value.length < 3) {
      setAirports([]);
      setError('');
      return;
    }

    try {
      setLoading(true);
      const data = await airportsCodeByCity(value);

      console.log(data)
      if (data.airports && data.airports.length > 0) {
        setAirports(data.airports);
        setError('');
      } else {
        setAirports([]);
        setError('No airports found.');
      }
    } catch (err) {
      setAirports([]);
      setError('Error fetching data');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAirport = (airport) => {
    setSelectedAirport(airport);
    setQuery(`${airport.name} (${airport.code})`);
    setAirports([]); // hide the dropdown
  };

  return (
    <div className="airport-search relative w-96">
      <input
        type="text"
        placeholder="Enter city name"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyUp={handleKeyUp}
        className="border p-2 rounded w-full"
      />

      {loading && <p className="text-gray-500 text-sm mt-1">Loading...</p>}
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}

      {airports.length > 0 && (
        <ul className="absolute z-10 w-full bg-white border rounded mt-1 shadow max-h-60 overflow-y-auto">
          {airports.map((airport, index) => (
            <li
              key={index}
              onClick={() => handleSelectAirport(airport)}
              className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
            >
              {airport.name} ({airport.code}) - {airport.country}
            </li>
          ))}
        </ul>
      )}

      {selectedAirport && (
        <div className="mt-3 p-2 bg-green-100 text-green-800 rounded">
          Selected: <strong>{selectedAirport.name}</strong> ({selectedAirport.code}) - {selectedAirport.country}
        </div>
      )}
    </div>
  );
};

export default AirportSearch;
