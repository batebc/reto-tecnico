import type { HttpClient } from "./HttpClient";

export type SwCharacter = {
  name: string;
  height: string;
  mass: string;
  hairColor: string;
  skinColor: string;
  eyeColor: string;
  birthYear: string;
  gender: string;
  homeworld: string;
  url: string;
};

export type SwPlanet = {
  name: string;
  climate: string;
  terrain: string;
  population: string;
  url: string;
};

export class SwapiAdapter {
  private client: HttpClient;
  private basePath: string;

  constructor(client: HttpClient, baseUrl = "https://swapi.dev/api") {
    this.client = client;
    this.basePath = baseUrl.replace(/\/+$/, "");
  }

  async fetchCharacterByName(name: string): Promise<SwCharacter | null> {
    const q = encodeURIComponent(name.trim());
    const path = `/people/?search=${q}`;
    const res = await this.client.get<{ count: number; results: any[] }>(
      `${this.basePath}${path}`
    );

    const data = res?.data;
    if (!data || !Array.isArray(data.results) || data.results.length === 0) {
      return null;
    }

    return this.normalizeCharacter(data.results[0]);
  }

  async fetchPlanetByUrl(url: string): Promise<SwPlanet | null> {
    const res = await this.client.get<any>(url);
    if (!res?.data) return null;

    return this.normalizePlanet(res.data);
  }

  private normalizeCharacter(raw: any): SwCharacter {
    return {
      name: raw.name,
      height: raw.height,
      mass: raw.mass,
      hairColor: raw.hair_color,
      skinColor: raw.skin_color,
      eyeColor: raw.eye_color,
      birthYear: raw.birth_year,
      gender: raw.gender,
      homeworld: raw.homeworld,
      url: raw.url,
    };
  }

  private normalizePlanet(raw: any): SwPlanet {
    return {
      name: raw.name,
      climate: raw.climate,
      terrain: raw.terrain,
      population: raw.population,
      url: raw.url,
    };
  }
}
