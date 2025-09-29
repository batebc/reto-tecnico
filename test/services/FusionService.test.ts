import { FusionService } from "../../app/services/FusionService";
import { SwapiAdapter } from "../../app/adapters/SwapiAdapter";
import { WeatherAdapter } from "../../app/adapters/WeatherAdapter";

jest.mock("../../app/adapters/SwapiAdapter");
jest.mock("../../app/adapters/WeatherAdapter");

describe("FusionService", () => {
  let service: FusionService;
  let mockSwapiAdapter: jest.Mocked<SwapiAdapter>;
  let mockWeatherAdapter: jest.Mocked<WeatherAdapter>;

  beforeEach(() => {
    mockSwapiAdapter = new SwapiAdapter(
      null as any
    ) as jest.Mocked<SwapiAdapter>;
    mockWeatherAdapter = new WeatherAdapter(
      null as any,
      "test"
    ) as jest.Mocked<WeatherAdapter>;

    service = new FusionService(mockSwapiAdapter, mockWeatherAdapter);

    jest.clearAllMocks();
  });

  describe("fuseCharacterWithWeather", () => {
    it("should fuse character and weather data successfully", async () => {
      const mockCharacter = {
        name: "Luke Skywalker",
        height: "172",
        mass: "77",
        hairColor: "blond",
        skinColor: "fair",
        eyeColor: "blue",
        birthYear: "19BBY",
        gender: "male",
        homeworld: "https://swapi.dev/api/planets/1/",
        url: "https://swapi.dev/api/people/1/",
      };

      const mockPlanet = {
        name: "Tatooine",
        climate: "arid",
        terrain: "desert",
        population: "200000",
        url: "https://swapi.dev/api/planets/1/",
      };

      const mockWeather = {
        city: "Dubai",
        temperature: 30.1,
        condition: "Clear",
        humidity: 70,
        description: "Clear - Feels like 35.4°C",
      };

      mockSwapiAdapter.fetchCharacterByName = jest
        .fn()
        .mockResolvedValue(mockCharacter);
      mockSwapiAdapter.fetchPlanetByUrl = jest
        .fn()
        .mockResolvedValue(mockPlanet);
      mockWeatherAdapter.fetchWeatherByCity = jest
        .fn()
        .mockResolvedValue(mockWeather);

      const result = await service.fuseCharacterWithWeather("Luke");

      expect(result).toBeDefined();
      expect(result?.character).toEqual(mockCharacter);
      expect(result?.planet).toEqual(mockPlanet);
      expect(result?.weather).toEqual(mockWeather);
      expect(result?.fusedAt).toBeDefined();

      expect(mockSwapiAdapter.fetchCharacterByName).toHaveBeenCalledWith(
        "Luke"
      );
      expect(mockSwapiAdapter.fetchPlanetByUrl).toHaveBeenCalledWith(
        mockCharacter.homeworld
      );
      expect(mockWeatherAdapter.fetchWeatherByCity).toHaveBeenCalledWith(
        "Dubai"
      );
    });

    it("should return null when character is not found", async () => {
      mockSwapiAdapter.fetchCharacterByName = jest.fn().mockResolvedValue(null);

      const result = await service.fuseCharacterWithWeather(
        "PersonajeInexistente"
      );

      expect(result).toBeNull();
      expect(mockSwapiAdapter.fetchPlanetByUrl).not.toHaveBeenCalled();
      expect(mockWeatherAdapter.fetchWeatherByCity).not.toHaveBeenCalled();
    });
  });
});
