import { SwapiAdapter } from "../../app/adapters/SwapiAdapter";
import { HttpClient, HttpResponse } from "../../app/adapters/HttpClient";

const mockHttpClient: jest.Mocked<HttpClient> = {
  get: jest.fn(),
  post: jest.fn(),
};

describe("SwapiAdapter", () => {
  let adapter: SwapiAdapter;

  beforeEach(() => {
    adapter = new SwapiAdapter(mockHttpClient);
    jest.clearAllMocks();
  });

  describe("fetchCharacterByName", () => {
    it("should return a character when found", async () => {
      const mockResponse: HttpResponse = {
        status: 200,
        data: {
          count: 1,
          results: [
            {
              name: "Luke Skywalker",
              height: "172",
              mass: "77",
              hair_color: "blond",
              skin_color: "fair",
              eye_color: "blue",
              birth_year: "19BBY",
              gender: "male",
              homeworld: "https://swapi.dev/api/planets/1/",
              url: "https://swapi.dev/api/people/1/",
            },
          ],
        },
      };

      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await adapter.fetchCharacterByName("Luke");

      expect(result).toEqual({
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
      });

      expect(mockHttpClient.get).toHaveBeenCalledWith(
        "https://swapi.dev/api/people/?search=Luke"
      );
    });

    it("should return null when character not found", async () => {
      const mockResponse: HttpResponse = {
        status: 200,
        data: {
          count: 0,
          results: [],
        },
      };

      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await adapter.fetchCharacterByName("PersonajeInexistente");

      expect(result).toBeNull();
    });

    it("should handle API errors gracefully", async () => {
      mockHttpClient.get.mockRejectedValue(new Error("Network error"));

      await expect(adapter.fetchCharacterByName("Luke")).rejects.toThrow(
        "Network error"
      );
    });
  });

  describe("fetchPlanetByUrl", () => {
    it("should return planet data when URL is valid", async () => {
      const mockResponse: HttpResponse = {
        status: 200,
        data: {
          name: "Tatooine",
          climate: "arid",
          terrain: "desert",
          population: "200000",
          url: "https://swapi.dev/api/planets/1/",
        },
      };

      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await adapter.fetchPlanetByUrl(
        "https://swapi.dev/api/planets/1/"
      );

      expect(result).toEqual({
        name: "Tatooine",
        climate: "arid",
        terrain: "desert",
        population: "200000",
        url: "https://swapi.dev/api/planets/1/",
      });
    });
  });
});
