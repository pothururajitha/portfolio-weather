
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherCard = document.getElementById("weatherCard");
const message = document.getElementById("message");

// Search button event
searchBtn.addEventListener("click", getWeather);

// Enter key event
cityInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        getWeather();
    }
});

// Get weather information
async function getWeather() {
    const city = cityInput.value.trim();

    if (!city) {
        message.textContent = "Please enter a city name!";
        weatherCard.hidden = true;
        return;
    }

    message.textContent = "Loading weather...";
    searchBtn.disabled = true;
    weatherCard.hidden = true;

    try {
        // Step 1: Get city coordinates
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to find city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found! Try another city.");
        }

        const location = geoData.results[0];
        const latitude = location.latitude;
        const longitude = location.longitude;

        // Step 2: Get live weather data
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather data.");
        }

        const weatherData = await weatherResponse.json();

        // Step 3: Extract current weather
        const current = weatherData.current;

        // Step 4: Display weather information
        document.getElementById("cityName").textContent =
            `${location.name}, ${location.country}`;

        document.getElementById("date").textContent =
            "Updated: " + current.time.replace("T", " ");

        document.getElementById("temperature").textContent =
            `${current.temperature_2m}°C`;

        document.getElementById("humidity").textContent =
            `${current.relative_humidity_2m}%`;

        document.getElementById("wind").textContent =
            `${current.wind_speed_10m} km/h`;

        document.getElementById("feelsLike").textContent =
            `${current.apparent_temperature}°C`;

        // Step 5: Weather condition
        const weather = getWeatherCondition(current.weather_code);

        document.getElementById("condition").textContent =
            weather.description;

        document.getElementById("weatherIcon").textContent =
            weather.icon;

        weatherCard.hidden = false;
        message.textContent = "";

    } catch (error) {
        message.textContent = error.message ||
            "Something went wrong. Please try again.";

    } finally {
        searchBtn.disabled = false;
    }
}

// Convert weather codes into descriptions
function getWeatherCondition(code) {
    const conditions = {
        0: { description: "Clear Sky", icon: "☀️" },
        1: { description: "Mainly Clear", icon: "🌤️" },
        2: { description: "Partly Cloudy", icon: "⛅" },
        3: { description: "Overcast", icon: "☁️" },
        45: { description: "Foggy", icon: "🌫️" },
        48: { description: "Depositing Rime Fog", icon: "🌫️" },
        51: { description: "Light Drizzle", icon: "🌦️" },
        53: { description: "Moderate Drizzle", icon: "🌦️" },
        55: { description: "Dense Drizzle", icon: "🌧️" },
        61: { description: "Slight Rain", icon: "🌧️" },
        63: { description: "Moderate Rain", icon: "🌧️" },
        65: { description: "Heavy Rain", icon: "🌧️" },
        71: { description: "Slight Snow", icon: "❄️" },
        73: { description: "Moderate Snow", icon: "❄️" },
        75: { description: "Heavy Snow", icon: "❄️" },
        80: { description: "Rain Showers", icon: "🌦️" },
        81: { description: "Moderate Showers", icon: "🌧️" },
        82: { description: "Heavy Showers", icon: "⛈️" },
        95: { description: "Thunderstorm", icon: "⛈️" },
        96: { description: "Thunderstorm with Hail", icon: "⛈️" },
        99: { description: "Heavy Thunderstorm with Hail", icon: "⛈️" }
    };

    return conditions[code] || {
        description: "Unknown Weather",
        icon: "🌡️"
    };
}
