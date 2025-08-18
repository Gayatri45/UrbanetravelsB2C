import { useState } from 'react';
import { searchFlights } from '../api/api';

export default function SearchForm() {
  const [searchData, setSearchData] = useState({
    origin: '',
    destination: '',
    departureDate: '',
  });
  const [results, setResults] = useState([]);

  const handleSearch = async () => {
    try {
      const response = await searchFlights(searchData);
      if (response?.data) {
        setResults(response.data);
      } else {
        setResults([]); // Ensure results are reset if no data is received
      }
    } catch (error) {
      console.error('Error fetching flights:', error);
      setResults([]); // Reset results on error
    }
  };

  return (
    <div>
      <input
        type="text"
        placeholder="Origin"
        onChange={(e) =>
          setSearchData((prev) => ({ ...prev, origin: e.target.value }))
        }
      />
      <input
        type="text"
        placeholder="Destination"
        onChange={(e) =>
          setSearchData((prev) => ({ ...prev, destination: e.target.value }))
        }
      />
      <input
        type="date"
        onChange={(e) =>
          setSearchData((prev) => ({ ...prev, departureDate: e.target.value }))
        }
      />
      <button onClick={handleSearch}>Search</button>

      {results.length > 0 ? (
        <div>{JSON.stringify(results, null, 2)}</div>
      ) : (
        <p>No flights found</p>
      )}
    </div>
  );
}
