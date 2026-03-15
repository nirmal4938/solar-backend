// src/services/weather.service.js
import axios from "axios";
import { logger } from "../utils/logger.js";

const WEATHER_BASE_URL =
  "https://api.open-meteo.com/v1/forecast";

export const getWeatherForPlant = async ({
    // 26.30941564656235
    // 86.75824501843329
  latitude,
  longitude
}) => {
  try {
    if (!latitude || !longitude) {
      throw new Error(
        "Invalid plant coordinates"
      );
    }

    const response = await axios.get(
      WEATHER_BASE_URL,
      {
        params: {
          latitude,
          longitude,
          current:
            "temperature_2m,cloudcover,shortwave_radiation",
            timezone: "auto"
        },
        timeout: 5000,
      }
    );

    const data = response.data;

    const weather = {
      solarIrradiance:
        data.current?.shortwave_radiation ?? 0,
      cloudCover:
        data.current?.cloudcover ?? 0,
      temperature:
        data.current?.temperature_2m ?? 25
    };

    return weather;

  } catch (error) {
    logger.error(
      "Open-Meteo API failed:",
      error.message
    );

    // 🔥 Safe fallback (plant assumed cloudy)
    return {
      solarIrradiance: 0,
      cloudCover: 100,
      temperature: 25
    };
  }
};