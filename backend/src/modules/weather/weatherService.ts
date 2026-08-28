// ─── Weather Module ───
import { WEATHER } from '../../data/demoData.js';
import { WeatherData } from '../../types/index.js';

export const weatherService = {
  getCurrent: (simWeather?: WeatherData): WeatherData => simWeather || WEATHER,
};
