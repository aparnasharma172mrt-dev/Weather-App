import { useState } from "react";
import "./App.css";

const API_KEY = import.meta.env.VITE_OWM_KEY;

// City ka local time: timezone offset (seconds) add karke UTC mein format karte hain
const cityTime = (unix, offset) =>
  new Date((unix + offset) * 1000).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [status, setStatus] = useState("Type a city name and press Search.");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!city.trim()) return setStatus("Please enter a city name.");

    setLoading(true);
    setStatus("Loading...");
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
          city.trim()
        )}&units=metric&appid=${API_KEY}`
      );
      if (res.status === 404) throw new Error("City not found. Check the spelling.");
      if (res.status === 401) throw new Error("API key is invalid or not active yet.");
      if (!res.ok) throw new Error("Could not load weather. Try again.");

      setWeather(await res.json());
      setStatus("Weather loaded.");
    } catch (err) {
      setWeather(null);
      setStatus(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="card">
      <h1>Weather App</h1>
      <p className="muted">
        Fetch real-time weather for any city using an API (OpenWeatherMap).
      </p>

      <form className="search" onSubmit={handleSubmit}>
        <input
          type="search"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Enter city"
          aria-label="City name"
        />
        <button disabled={loading}>Search</button>
      </form>

      {weather && <WeatherCard data={weather} />}

      <p className="muted" role="status">{status}</p>

      <details>
        <summary>How it works (short)</summary>
        <p className="muted">
          The app sends your city name to OpenWeatherMap and shows the response.
        </p>
      </details>
    </main>
  );
}

function WeatherCard({ data }) {
  const { name, sys, main, wind, weather, timezone, dt, coord } = data;
  const { lat, lon } = coord;
  const map = `https://www.openstreetmap.org/export/embed.html?bbox=${lon - 0.2},${
    lat - 0.1
  },${lon + 0.2},${lat + 0.1}&marker=${lat},${lon}`;

  return (
    <section className="result">
      <div>
        <h2>{name}, {sys.country}</h2>
        <p className="muted desc">
          {weather[0].description} · {cityTime(dt, timezone)}
        </p>
        <div className="temp">
          {Math.round(main.temp)}°C
          <img
            src={`https://openweathermap.org/img/wn/${weather[0].icon}@2x.png`}
            alt={weather[0].description}
          />
        </div>
      </div>

      <iframe className="map" title={`Map of ${name}`} src={map} />

      <p>Humidity: <b>{main.humidity}%</b></p>
      <p>Wind: <b>{wind.speed} m/s</b></p>
      <p>Sunrise: <b>{cityTime(sys.sunrise, timezone)}</b></p>
      <p>Sunset: <b>{cityTime(sys.sunset, timezone)}</b></p>
    </section>
  );
}