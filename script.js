const searchBtn = document.getElementById('search-btn');
const cityInput = document.getElementById('city-input');
const weatherContent = document.getElementById('weather-content');
const loadingSpinner = document.getElementById('loading-spinner');
const emptyState = document.getElementById('empty-state');
const errorMessage = document.getElementById('error-message');

// Open-Meteo Free API Integration (No Keys Required)
const GEO_API_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_API_URL = 'https://api.open-meteo.com/v1/forecast';

// Professional UI Icons map
const weatherCodeMap = {
    0: { label: 'Clear sky', icon: 'ph-sun', color: ['#fbbf24', '#f59e0b'] },
    1: { label: 'Mainly clear', icon: 'ph-cloud-sun', color: ['#fcd34d', '#9ca3af'] },
    2: { label: 'Partly cloudy', icon: 'ph-cloud-sun', color: ['#fcd34d', '#9ca3af'] },
    3: { label: 'Overcast', icon: 'ph-cloud', color: ['#9ca3af', '#6b7280'] },
    45: { label: 'Fog', icon: 'ph-cloud-fog', color: ['#d1d5db', '#9ca3af'] },
    48: { label: 'Depositing rime fog', icon: 'ph-cloud-fog', color: ['#d1d5db', '#9ca3af'] },
    51: { label: 'Light drizzle', icon: 'ph-cloud-rain', color: ['#93c5fd', '#3b82f6'] },
    53: { label: 'Moderate drizzle', icon: 'ph-cloud-rain', color: ['#93c5fd', '#3b82f6'] },
    55: { label: 'Dense drizzle', icon: 'ph-cloud-rain', color: ['#93c5fd', '#3b82f6'] },
    56: { label: 'Light freezing drizzle', icon: 'ph-cloud-snow', color: ['#bfdbfe', '#60a5fa'] },
    57: { label: 'Dense freezing drizzle', icon: 'ph-cloud-snow', color: ['#bfdbfe', '#60a5fa'] },
    61: { label: 'Slight rain', icon: 'ph-cloud-rain', color: ['#60a5fa', '#2563eb'] },
    63: { label: 'Moderate rain', icon: 'ph-cloud-rain', color: ['#60a5fa', '#2563eb'] },
    65: { label: 'Heavy rain', icon: 'ph-cloud-rain', color: ['#3b82f6', '#1d4ed8'] },
    66: { label: 'Light freezing rain', icon: 'ph-cloud-snow', color: ['#93c5fd', '#60a5fa'] },
    67: { label: 'Heavy freezing rain', icon: 'ph-cloud-snow', color: ['#93c5fd', '#60a5fa'] },
    71: { label: 'Slight snow', icon: 'ph-snowflake', color: ['#e0f2fe', '#bae6fd'] },
    73: { label: 'Moderate snow', icon: 'ph-snowflake', color: ['#e0f2fe', '#bae6fd'] },
    75: { label: 'Heavy snow', icon: 'ph-snowflake', color: ['#e0f2fe', '#bae6fd'] },
    77: { label: 'Snow grains', icon: 'ph-snowflake', color: ['#e0f2fe', '#bae6fd'] },
    80: { label: 'Rain showers', icon: 'ph-cloud-rain', color: ['#60a5fa', '#3b82f6'] },
    81: { label: 'Moderate showers', icon: 'ph-cloud-rain', color: ['#3b82f6', '#2563eb'] },
    82: { label: 'Violent showers', icon: 'ph-cloud-lightning', color: ['#1d4ed8', '#1e3a8a'] },
    85: { label: 'Snow showers', icon: 'ph-cloud-snow', color: ['#bfdbfe', '#93c5fd'] },
    86: { label: 'Heavy snow showers', icon: 'ph-cloud-snow', color: ['#93c5fd', '#60a5fa'] },
    95: { label: 'Thunderstorm', icon: 'ph-cloud-lightning', color: ['#fcd34d', '#4b5563'] },
    96: { label: 'Thunderstorm heavy', icon: 'ph-cloud-lightning', color: ['#fcd34d', '#4b5563'] },
    99: { label: 'Thunderstorm violent', icon: 'ph-cloud-lightning', color: ['#fcd34d', '#4b5563'] },
};

const getDayName = (dateString, format = 'short') => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { weekday: format });
};

const updateWeatherIcon = (code, elementId, isNight = false) => {
    const iconElement = document.getElementById(elementId);
    let mapping = weatherCodeMap[code] || weatherCodeMap[0];
    
    let iconClass = mapping.icon;
    let colorA = mapping.color[0];
    let colorB = mapping.color[1];

    if (isNight && (code === 0 || code === 1 || code === 2)) {
        iconClass = code === 0 ? 'ph-moon' : 'ph-cloud-moon';
        colorA = '#e2e8f0';
        colorB = '#94a3b8';
    }

    iconElement.className = `ph-fill ${iconClass} tooltip`;
    iconElement.style.background = `linear-gradient(180deg, ${colorA}, ${colorB})`;
    iconElement.style.webkitBackgroundClip = 'text';
    iconElement.style.webkitTextFillColor = 'transparent';
    
    return mapping.label;
};

const fetchWeather = async (city) => {
    try {
        emptyState.classList.add('hidden');
        weatherContent.classList.add('hidden');
        errorMessage.classList.add('hidden');
        loadingSpinner.classList.remove('hidden');

        // Geocoding Search
        const geoRes = await fetch(`${GEO_API_URL}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
        const geoData = await geoRes.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error('City not found');
        }

        const location = geoData.results[0];
        const { latitude, longitude, name, country } = location;

        // Fetch Current and Daily Forecast Data
        const url = `${WEATHER_API_URL}?latitude=${latitude}&longitude=${longitude}` +
                    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,wind_speed_10m,weather_code` +
                    `&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;
        
        const weatherRes = await fetch(url);
        const weatherData = await weatherRes.json();

        // Bind Current Weather Data
        document.getElementById('city-name').textContent = name;
        document.getElementById('country-name').textContent = country;
        
        const current = weatherData.current;
        document.getElementById('current-temp').textContent = Math.round(current.temperature_2m);
        document.getElementById('humidity').textContent = `${Math.round(current.relative_humidity_2m)}%`;
        document.getElementById('wind-speed').textContent = `${Math.round(current.wind_speed_10m)} km/h`;
        document.getElementById('feels-like').textContent = `${Math.round(current.apparent_temperature)}°C`;

        const isNight = current.is_day === 0;
        const description = updateWeatherIcon(current.weather_code, 'weather-icon', isNight);
        document.getElementById('weather-desc').textContent = description;

        // Bind 5-Day Forecast Data
        const forecastContainer = document.getElementById('forecast-container');
        forecastContainer.innerHTML = ''; 

        const daily = weatherData.daily;
        // Show next 5 days
        for (let i = 1; i <= 5; i++) {
            const dayName = getDayName(daily.time[i]);
            const maxTemp = Math.round(daily.temperature_2m_max[i]);
            const minTemp = Math.round(daily.temperature_2m_min[i]);
            const code = daily.weather_code[i];
            
            let mapping = weatherCodeMap[code] || weatherCodeMap[0];

            const item = document.createElement('div');
            item.className = 'forecast-item';
            
            // Set gradient directly
            const grad = `linear-gradient(180deg, ${mapping.color[0]}, ${mapping.color[1]})`;

            item.innerHTML = `
                <span class="day">${dayName}</span>
                <i class="ph-fill ${mapping.icon}" style="background: ${grad}; -webkit-background-clip: text; -webkit-text-fill-color: transparent;"></i>
                <span class="high-low">${maxTemp}°<span style="color: var(--text-secondary); font-size: 11px; margin-left: 3px">${minTemp}°</span></span>
            `;
            forecastContainer.appendChild(item);
        }

        // Display results
        loadingSpinner.classList.add('hidden');
        weatherContent.classList.remove('hidden');

    } catch (error) {
        console.error("Error fetching weather:", error);
        loadingSpinner.classList.add('hidden');
        errorMessage.classList.remove('hidden');
        emptyState.classList.remove('hidden');
    }
};

searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        fetchWeather(city);
    }
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            fetchWeather(city);
        }
    }
});
