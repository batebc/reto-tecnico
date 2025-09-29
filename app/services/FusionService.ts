import type {
  SwapiAdapter,
  SwCharacter,
  SwPlanet,
} from "../adapters/SwapiAdapter";
import type { WeatherAdapter, WeatherData } from "../adapters/WeatherAdapter";

const PLANET_TO_CITY_MAP: Record<string, string> = {
  Tatooine: "Dubai",
  Hoth: "Reykjavik",
  Endor: "Seattle",
  Naboo: "Venice",
  Coruscant: "New York",
  Dagobah: "Amazon",
  Alderaan: "Switzerland",
};

export type FusedData = {
  character: SwCharacter;
  planet: SwPlanet;
  weather: WeatherData;
  fusedAt: string;
};

export class FusionService {
  constructor(
    private swapiAdapter: SwapiAdapter,
    private weatherAdapter: WeatherAdapter
  ) {}

  async fuseCharacterWithWeather(
    characterName: string
  ): Promise<FusedData | null> {
    const character =
      await this.swapiAdapter.fetchCharacterByName(characterName);
    if (!character) return null;

    const planet = await this.swapiAdapter.fetchPlanetByUrl(
      character.homeworld
    );
    if (!planet) return null;

    const city = PLANET_TO_CITY_MAP[planet.name] || "Lima";

    const weather = await this.weatherAdapter.fetchWeatherByCity(city);
    if (!weather) return null;

    return {
      character,
      planet,
      weather,
      fusedAt: new Date().toISOString(),
    };
  }
}
