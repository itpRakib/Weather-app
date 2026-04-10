const weatherDataEl = document.getElementById("weather-data");
const cityInputEl = document.getElementById("city-input");
const formEl = document.getElementById("weather-form");
const errorMessageEl = document.getElementById("error-message");
const noteEl = document.querySelector(".note");

noteEl.textContent = "Powered by Open-Meteo";

formEl.addEventListener("submit", (event) => {
  event.preventDefault();
  const cityValue = cityInputEl.value.trim();

  if (!cityValue) {
    setError("Please enter a city name.");
    return;
  }

  setError("");
  getWeatherData(cityValue);
});

function setError(message) {
  errorMessageEl.textContent = message;
}

function getWeatherEmoji(weatherCode) {
  const code = Number(weatherCode);
  if (code === 0) return "☀️";
  if (code === 1 || code === 2) return "🌤️";
  if (code === 3) return "☁️";
  if (code >= 45 && code <= 48) return "🌫️";
  if (code >= 51 && code <= 55) return "🌦️";
  if (code >= 56 && code <= 65) return "🌧️";
  if (code >= 66 && code <= 67) return "🌨️";
  if (code >= 71 && code <= 77) return "❄️";
  if (code >= 80 && code <= 82) return "🌧️";
  if (code >= 85 && code <= 86) return "❄️";
  if (code >= 95) return "⛈️";
  return "🌤️";
}

function getWeatherDescription(weatherCode) {
  const code = Number(weatherCode);
  if (code === 0) return "clear sky";
  if (code === 1) return "mainly clear";
  if (code === 2) return "partly cloudy";
  if (code === 3) return "overcast";
  if (code === 45 || code === 48) return "foggy";
  if (code >= 51 && code <= 55) return "light drizzle";
  if (code === 56 || code === 57) return "freezing drizzle";
  if (code >= 61 && code <= 65) return "rainy";
  if (code >= 66 && code <= 67) return "freezing rain";
  if (code >= 71 && code <= 77) return "snowy";
  if (code >= 80 && code <= 82) return "showers";
  if (code >= 85 && code <= 86) return "snow showers";
  if (code >= 95) return "thunderstorms";
  return "mild weather";
}

function getWindDirectionLabel(degrees) {
  const directions = [
    "N",
    "NNE",
    "NE",
    "ENE",
    "E",
    "ESE",
    "SE",
    "SSE",
    "S",
    "SSW",
    "SW",
    "WSW",
    "W",
    "WNW",
    "NW",
    "NNW",
  ];
  const index = Math.round((degrees % 360) / 22.5) % 16;
  return directions[index];
}

function renderWeather(location, forecast) {
  const currentTemp = Math.round(forecast.current_weather.temperature);
  const weatherCode = forecast.current_weather.weathercode;
  const windSpeed = forecast.current_weather.windspeed;
  const windDirection = getWindDirectionLabel(forecast.current_weather.winddirection);
  const time = new Date(forecast.current_weather.time).toLocaleString();
  const sunrise = forecast.daily.sunrise[0];
  const sunset = forecast.daily.sunset[0];
  const hourlyTimes = forecast.hourly.time.slice(0, 8);
  const hourlyTemps = forecast.hourly.temperature_2m.slice(0, 8);

  weatherDataEl.querySelector(".icon").textContent = getWeatherEmoji(weatherCode);
  weatherDataEl.querySelector(
    ".temperature"
  ).textContent = `${currentTemp}°C`;
  weatherDataEl.querySelector(
    ".location"
  ).textContent = `${location.name}${location.country ? ", " + location.country : ""}`;
  const weatherDescription = getWeatherDescription(weatherCode);
  weatherDataEl.querySelector(
    ".description"
  ).textContent = `${weatherDescription} around ${location.name}`;
  weatherDataEl.querySelector(
    ".updated"
  ).textContent = `Updated: ${time}`;

  weatherDataEl.querySelector(".details").innerHTML = `
    <div><strong>${windSpeed} m/s</strong><span>Wind (${windDirection})</span></div>
    <div><strong>${sunrise}</strong><span>Sunrise</span></div>
    <div><strong>${sunset}</strong><span>Sunset</span></div>
  `;

  const hourlyList = hourlyTimes
    .map((item, index) => {
      const temp = Math.round(hourlyTemps[index]);
      const hour = new Date(item).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
      return `<div class="hour-item"><strong>${temp}°C</strong><span>${hour}</span></div>`;
    })
    .join("");

  weatherDataEl.querySelector(
    ".details"
  ).innerHTML += `<div class="hourly-list">${hourlyList}</div>`;

  weatherDataEl.classList.remove("hidden");
}

async function fetchLocation(cityValue) {
  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      cityValue
    )}&count=1`
  );

  if (!response.ok) {
    throw new Error("Unable to search city location.");
  }

  const data = await response.json();
  if (!data.results || data.results.length === 0) {
    throw new Error("City not found. Try another city name.");
  }

  return data.results[0];
}

async function fetchForecast(latitude, longitude) {
  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=temperature_2m&daily=sunrise,sunset&current_weather=true&timezone=auto`
  );

  if (!response.ok) {
    throw new Error("Unable to fetch weather forecast.");
  }

  return response.json();
}

async function getWeatherData(cityValue) {
  weatherDataEl.classList.add("hidden");

  try {
    const location = await fetchLocation(cityValue);
    const forecast = await fetchForecast(location.latitude, location.longitude);
    setError("");
    renderWeather(location, forecast);
  } catch (error) {
    setError(error.message || "An unexpected error occurred.");
  }
}
