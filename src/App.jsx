import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async (dateStr) => {
    try {
      setLoading(true);
      const day = new Date(dateStr).getDate();
      const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000';
      const response = await axios.get(`${baseUrl}/api/parental-legacy?day=${day}`);
      setData(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching data:', err);
      const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000';
      setError(`Failed to load data from ${baseUrl}. Please ensure the backend is live and CORS is enabled.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(selectedDate);
  }, [selectedDate]);

  const handleDateChange = (e) => {
    setSelectedDate(e.target.value);
  };

  return (
    <div className={`container ${data ? (data.isMotherDominant ? 'dominance-mother' : 'dominance-father') : ''}`}>
      <header>
        <h1>Parental Legacy Chart</h1>
        <p className="subtitle">Life factors balanced by date-driven ancestral resonance</p>
      </header>

      <div className="controls">
        <div className="date-picker-wrapper">
          <label htmlFor="date-picker">Select Analysis Date</label>
          <div className="input-container">
            <input
              id="date-picker"
              type="date"
              value={selectedDate}
              onChange={handleDateChange}
            />
            <span className="calendar-icon">📅</span>
          </div>
        </div>

        {data && (
          <div className={`dominance-indicator ${data.isMotherDominant ? 'dominance-mother' : 'dominance-father'}`}>
            {data.isMotherDominant ? (
              <>
                <span className="icon">♀</span>
                <span>Mother Dominant (Odd Date)</span>
              </>
            ) : (
              <>
                <span className="icon">♂</span>
                <span>Father Dominant (Even Date)</span>
              </>
            )}
          </div>
        )}
      </div>

      {loading ? (
        <div className="loading">Calculating legacy values...</div>
      ) : error ? (
        <div className="error">{error}</div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Life Factor</th>
                <th className={data.isMotherDominant ? 'dominant-header' : ''}>
                  {data.isMotherDominant && <span className="dominance-dot mother-dot"></span>}
                  Mother
                </th>
                <th className={!data.isMotherDominant ? 'dominant-header' : ''}>
                  {!data.isMotherDominant && <span className="dominance-dot father-dot"></span>}
                  Father
                </th>
                <th>Normalized Total</th>
                <th>Minimum</th>
                <th>Maximum</th>
              </tr>
            </thead>
            <tbody>
              {data.factors.map((factor, index) => (
                <tr key={index} className="table-row" style={{ animationDelay: `${index * 0.05}s` }}>
                  <td className="life-factor-name">{factor.name}</td>
                  <td className={`brown-figure ${data.isMotherDominant ? 'dominant-column' : ''}`}>
                    {factor.mother.toFixed(3)}
                  </td>
                  <td className={`brown-figure ${!data.isMotherDominant ? 'dominant-column' : ''}`}>
                    {factor.father.toFixed(3)}
                  </td>
                  <td className="total-figure">{factor.total.toFixed(3)}</td>
                  <td>{factor.min.toFixed(3)}</td>
                  <td>{factor.max.toFixed(3)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="grand-total-row">
                <td className="grand-total-label">Overall Total</td>
                <td className="brown-figure">{data.factors.reduce((sum, f) => sum + f.mother, 0).toFixed(3)}</td>
                <td className="brown-figure">{data.factors.reduce((sum, f) => sum + f.father, 0).toFixed(3)}</td>
                <td className="overall-sum">{data.overallTotal.toFixed(3)}</td>
                <td>-</td>
                <td>-</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      <footer className="footer-note">
        <p>Values of Brown figures will always change but the total of all will come to 100.</p>
        <p>On odd dates, Mother's values are higher. On even dates, Father's values are higher.</p>
      </footer>
    </div>
  );
}

export default App;
