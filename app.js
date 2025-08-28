const API_KEY = "YOUR_OPENWEATHER_API_KEY"; // Replace with your key

// Get coordinates using Direct Geocoding API
async function getCoordinates(pincode) {
  const url = `https://api.openweathermap.org/geo/1.0/direct?q=${pincode},IN&limit=1&appid=${API_KEY}`;
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error("❌ Network error while fetching location.");
  }

  const data = await res.json();
  if (data.length === 0) {
    throw new Error("❌ Invalid pincode or location not found.");
  }

  return { lat: data[0].lat, lon: data[0].lon, name: data[0].name };
}

// Get 7-day forecast
async function getForecast(lat, lon) {
  const url = `https://api.openweathermap.org/data/2.5/onecall?lat=${lat}&lon=${lon}&exclude=current,minutely,hourly,alerts&units=metric&appid=${API_KEY}`;
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error("❌ Failed to fetch weather data.");
  }

  const data = await res.json();
  return data.daily;
}

// Render forecast
function renderForecast(locationName, daily) {
  const container = document.getElementById("forecast");
  container.innerHTML = `<h2>Weather for ${locationName}</h2>`;

  daily.slice(0, 7).forEach(day => {
    const date = new Date(day.dt * 1000);
    const dayName = date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

    container.innerHTML += `
      <div class="day-card">
        <h3>${dayName}</h3>
        <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png" alt="${day.weather[0].description}">
        <p>${day.weather[0].description}</p>
        <p>🌡️ ${day.temp.min.toFixed(1)}°C – ${day.temp.max.toFixed(1)}°C</p>
      </div>
    `;
  });
}

// Button click
document.getElementById("fetch-btn").addEventListener("click", async () => {
  const pincode = document.getElementById("pincode").value.trim();
  const errorEl = document.getElementById("error");
  const forecastEl = document.getElementById("forecast");

  errorEl.textContent = "";
  forecastEl.innerHTML = "";

  if (!/^\d{6}$/.test(pincode)) {
    errorEl.textContent = "⚠ Please enter a valid 6-digit Indian pincode.";
    return;
  }

  try {
    const { lat, lon, name } = await getCoordinates(pincode);
    const daily = await getForecast(lat, lon);
    renderForecast(`${name} (${pincode})`, daily);
  } catch (err) {
    errorEl.textContent = err.message;
  }
});
