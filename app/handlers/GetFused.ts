import { AxiosHttpClient } from "../adapters/AxiosHttpClient";
import { SwapiAdapter } from "../adapters/SwapiAdapter";
import { WeatherAdapter } from "../adapters/WeatherAdapter";
import { DynamoRepository } from "../repositories/DynamoRepository";
import { FusionService } from "../services/FusionService";
import { logger, setupLogContext } from "../utils/logger";

const TABLE_NAME = process.env.TABLE_NAME!;
const WEATHER_API_KEY = process.env.WEATHER_API_KEY!;

export const handler = async (event: any) => {
  setupLogContext(event);

  try {
    const name = event.queryStringParameters?.name;

    if (!name) {
      logger.warn('Missing "name" query parameter');
      return {
        statusCode: 400,
        body: JSON.stringify({ message: 'Missing "name" query parameter' }),
      };
    }

    logger.info("Fused data request received", { character: name });

    const httpClient = new AxiosHttpClient();
    const swapiAdapter = new SwapiAdapter(httpClient);
    const weatherAdapter = new WeatherAdapter(httpClient, WEATHER_API_KEY);
    const fusionService = new FusionService(swapiAdapter, weatherAdapter);
    const dynamoRepo = new DynamoRepository(TABLE_NAME);

    const endCacheTimer = logger.startTimer("Cache lookup");
    const cachedData = await dynamoRepo.getCachedFusion(name);
    endCacheTimer();

    if (cachedData) {
      logger.info("Cache hit - returning cached data", {
        character: name,
        cacheAge: cachedData.createdAt,
      });
      return {
        statusCode: 200,
        body: JSON.stringify({
          message: "Data retrieved from cache",
          fromCache: true,
          data: cachedData,
        }),
      };
    }

    logger.info("Cache miss - fetching fresh data", { character: name });

    const endFusionTimer = logger.startTimer("Data fusion");
    const fusedData = await fusionService.fuseCharacterWithWeather(name);
    endFusionTimer();

    if (!fusedData) {
      logger.warn("Character not found in SWAPI", { character: name });
      return {
        statusCode: 404,
        body: JSON.stringify({ message: `Character "${name}" not found` }),
      };
    }

    const endSaveTimer = logger.startTimer("Save to cache");
    await dynamoRepo.saveFusionData(name, fusedData);
    endSaveTimer();

    logger.info("Fusion completed successfully", {
      character: name,
      planet: fusedData.planet.name,
      city: fusedData.weather.city,
    });

    return {
      statusCode: 200,
      body: JSON.stringify(fusedData),
    };
  } catch (error) {
    logger.error("Error in GetFused handler", error, {
      queryParams: event.queryStringParameters,
    });

    return {
      statusCode: 500,
      body: JSON.stringify({
        message: "Internal server error. Check CloudWatch logs for details.",
      }),
    };
  } finally {
    logger.clearContext();
  }
};
