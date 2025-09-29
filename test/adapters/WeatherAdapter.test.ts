import { WeatherAdapter } from "../../app/adapters/WeatherAdapter";
import { HttpClient, HttpResponse } from "../../app/adapters/HttpClient";

const mockHttpClient: jest.Mocked<HttpClient> = {
  get: jest.fn(),
  post: jest.fn(),
};

describe("WeatherAdapter", () => {
  let adapter: WeatherAdapter;
  const API_KEY = "test-api-key";

  beforeEach(() => {
    adapter = new WeatherAdapter(mockHttpClient, API_KEY);
    jest.clearAllMocks();
  });

  describe("fetchWeatherByCity", () => {
    it("should return weather data for a valid city", async () => {
      const mockResponse: HttpResponse = {
        status: 200,
        data: {
          location: { name: "Dubai" },
          current: {
            temp_c: 30.1,
            condition: { text: "Clear" },
            humidity: 70,
            feelslike_c: 35.4,
          },
        },
      };

      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await adapter.fetchWeatherByCity("Dubai");

      expect(result).toEqual({
        city: "Dubai",
        temperature: 30.1,
        condition: "Clear",
        humidity: 70,
        description: "Clear - Feels like 35.4°C",
      });

      expect(mockHttpClient.get).toHaveBeenCalledWith(
        expect.stringContaining("Dubai")
      );
      expect(mockHttpClient.get).toHaveBeenCalledWith(
        expect.stringContaining(API_KEY)
      );
    });

    it("should return null when city is not found", async () => {
      mockHttpClient.get.mockRejectedValue(new Error("City not found"));

      const result = await adapter.fetchWeatherByCity("CiudadInexistente");

      expect(result).toBeNull();
    });
  });
});
