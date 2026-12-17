
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherDiv = document.getElementById("weather");
const forecastDiv = document.getElementById("forecast");
const errorDiv = document.getElementById("error");

// Get weather description and icon
function getWeatherInfo(code) {
    const weather = {
        0: ["Clear Sky", "☀️"],
        1: ["Mainly Clear", "🌤️"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Cloudy", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Foggy", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Drizzle", "🌦️"],
        55: ["Heavy Drizzle", "🌧️"],
        61: ["Light Rain", "🌧️"],
        63: ["Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        71: ["Light Snow", "🌨️"],
        73: ["Snow", "❄️"],
        75: ["Heavy Snow", "❄️"],
        80: ["Rain Showers", "🌦️"],
        81: ["Rain Showers", "🌧️"],
        82: ["Heavy Showers", "⛈️"],
        95: ["Thunderstorm", "⛈️"]
    };

    return weather[code] || ["Unknown Weather", "🌡️"];
}

// Search for city and get its coordinates
async function getWeather() {
    const city = cityInput.value.trim();

    errorDiv.textContent = "";
    weatherDiv.innerHTML = "";
    forecastDiv.innerHTML = "";

    if (!city) {
        errorDiv.textContent = "Please enter a city name!";
        return;
    }

    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";

    try {
        // Get city coordinates
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );

        if (!geoResponse.ok) {
            throw new Error("Unable to search for the city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please try another city.");
        }

        const location = geoData.results[0];
        const latitude = location.latitude;
        const longitude = location.longitude;

        // Get current weather and 5-day forecast
        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`
        );

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather data.");
        }

        const data = await weatherResponse.json();

        displayWeather(location, data);

    } catch (error) {
        errorDiv.textContent = error.message;
    } finally {
        searchBtn.disabled = false;
        searchBtn.textContent = "Search";
    }
}

// Display current weather
function displayWeather(location, data) {
    const current = data.current;
    const info = getWeatherInfo(current.weather_code);

    weatherDiv.innerHTML = `
        <div class="weather-card">
            <h2>${location.name}, ${location.country}</h2>
            <div class="weather-icon">${info[1]}</div>
            <div class="temperature">
                ${Math.round(current.temperature_2m)}°C
            </div>
            <h3>${info[0]}</h3>
            <p>Feels Like: ${current.apparent_temperature}°C</p>
            <p>Humidity: ${current.relative_humidity_2m}%</p>
            <p>Wind Speed: ${current.wind_speed_10m} km/h</p>
        </div>
    `;

    displayForecast(data.daily);
}

// Display 5-day forecast
function displayForecast(daily) {
    forecastDiv.innerHTML = "";

    daily.time.forEach((date, index) => {
        const info = getWeatherInfo(daily.weather_code[index]);

        forecastDiv.innerHTML += `
            <div class="forecast-card">
                <p><strong>${date}</strong></p>
                <div class="weather-icon">${info[1]}</div>
                <p>${info[0]}</p>
                <p>Max: ${Math.round(daily.temperature_2m_max[index])}°C</p>
                <p>Min: ${Math.round(daily.temperature_2m_min[index])}°C</p>
            </div>
        `;
    });
}

// Search button click
searchBtn.addEventListener("click", getWeather);

// Press Enter to search
cityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        getWeather();
    }
});
