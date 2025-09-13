import { useState, useEffect } from 'react';
import { getWeatherData } from '../services/geminiService.ts';

interface WeatherData {
  temperature: number;
  condition: string;
  location: string;
}

export const useWeather = () => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWeather = () => {
      if (!navigator.geolocation) {
        setError('Geolocation is not supported by your browser.');
        setLoading(false);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const data = await getWeatherData(position.coords.latitude, position.coords.longitude);
            if (data) {
              setWeather(data);
              setError(null);
            } else {
              setError('Failed to fetch weather data.');
            }
          } catch (err) {
            console.error(err);
            setError('An error occurred while fetching weather.');
          } finally {
            setLoading(false);
          }
        },
        () => {
          setError('Unable to retrieve your location.');
          setLoading(false);
        }
      );
    };

    fetchWeather();
  }, []);

  return { weather, loading, error };
};