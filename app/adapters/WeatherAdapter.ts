import type { HttpClient } from "./HttpClient";

export type WeatherData = {
  city: string;
  temperature: number;
  condition: string;
  humidity: number;
  description: string;
};

export class WeatherAdapter {
  private client: HttpClient;
  private basePath: string;
  private apiKey: string;

  constructor(
    client: HttpClient,
    apiKey: string,
    baseUrl = "https://api.weatherapi.com/v1"
  ) {
    this.client = client;
    this.basePath = baseUrl.replace(/\/+$/, "");
    this.apiKey = apiKey;
  }

  async fetchWeatherByCity(city: string): Promise<WeatherData | null> {
    const q = encodeURIComponent(city.trim());
    const path = `/current.json?key=${this.apiKey}&q=${q}&aqi=no`;

    try {
      const res = await this.client.get<any>(`${this.basePath}${path}`);
      if (!res?.data) return null;

      return this.normalizeWeather(res.data);
    } catch (error) {
      console.error(`Error fetching weather for ${city}:`, error);
      return null;
    }
  }

  private normalizeWeather(raw: any): WeatherData {
    return {
      city: raw.location?.name || "Unknown",
      temperature: raw.current?.temp_c || 0,
      condition: raw.current?.condition?.text || "Unknown",
      humidity: raw.current?.humidity || 0,
      description: `${raw.current?.condition?.text || "No data"} - Feels like ${raw.current?.feelslike_c || 0}°C`,
    };
  }
}
