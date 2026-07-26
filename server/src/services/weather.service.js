import axios from "axios";

function heatIntensity(temperatureC, humidity) {
  if (temperatureC >= 40 || (temperatureC >= 35 && humidity >= 70)) return "extreme";
  if (temperatureC >= 34 || humidity >= 80) return "high";
  if (temperatureC >= 28 || humidity >= 60) return "moderate";
  return "low";
}

export async function fetchWeatherByCity(city = "Hyderabad", countryCode = "IN") {
  const key = process.env.OPENWEATHER_API_KEY;
  if (!key || key.startsWith("replace")) {
    return {
      city,
      countryCode,
      temperatureC: 35,
      humidity: 70,
      condition: "Estimated Hot Weather",
      heatIntensity: "high",
      source: "estimated"
    };
  }

  const { data } = await axios.get("https://api.openweathermap.org/data/2.5/weather", {
    params: { q: `${city},${countryCode}`, appid: key, units: "metric" }
  });

  const temperatureC = data.main.temp;
  const humidity = data.main.humidity;

  return {
    city: data.name,
    countryCode: data.sys.country,
    temperatureC,
    humidity,
    condition: data.weather?.[0]?.main || "Unknown",
    heatIntensity: heatIntensity(temperatureC, humidity)
  };
}
