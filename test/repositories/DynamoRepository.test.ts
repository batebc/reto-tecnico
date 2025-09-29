import { DynamoRepository } from "../../app/repositories/DynamoRepository";
import {
  DynamoDBDocumentClient,
  PutCommand,
  QueryCommand,
} from "@aws-sdk/lib-dynamodb";

jest.mock("@aws-sdk/lib-dynamodb");
jest.mock("@aws-sdk/client-dynamodb");

describe("DynamoRepository", () => {
  let repository: DynamoRepository;
  let mockSend: jest.Mock;

  beforeEach(() => {
    mockSend = jest.fn();
    (DynamoDBDocumentClient.from as jest.Mock) = jest.fn().mockReturnValue({
      send: mockSend,
    });

    repository = new DynamoRepository("test-table");
    jest.clearAllMocks();
  });

  describe("saveFusionData", () => {
    it("should save fusion data with TTL", async () => {
      let capturedItem: any;
      mockSend.mockImplementation((command: any) => {
        capturedItem = command.input.Item;
        return Promise.resolve({});
      });

      const fusedData = {
        character: { name: "Luke" },
        planet: { name: "Tatooine" },
        weather: { city: "Dubai" },
      };

      await repository.saveFusionData("Luke Skywalker", fusedData);

      expect(mockSend).toHaveBeenCalled();
      expect(capturedItem.pk).toBe("CHARACTER#LukeSkywalker");
      expect(capturedItem.sk).toContain("FUSION#");
      expect(capturedItem.type).toBe("FUSION");
      expect(capturedItem.ttl).toBeDefined();
      expect(capturedItem.data).toEqual(fusedData);
    });
  });

  describe("getCachedFusion", () => {
    it("should return cached data if within 30 minutes", async () => {
      const now = new Date();
      const recentData = {
        pk: "CHARACTER#LukeSkywalker",
        sk: "FUSION#" + now.toISOString(),
        type: "FUSION",
        characterName: "Luke Skywalker",
        data: { character: { name: "Luke" } },
        createdAt: now.toISOString(),
        ttl: Math.floor(now.getTime() / 1000) + 1800,
      };

      mockSend.mockResolvedValue({
        Items: [recentData],
      });

      const result = await repository.getCachedFusion("Luke Skywalker");

      expect(result).toEqual(recentData.data);
      expect(mockSend).toHaveBeenCalledWith(expect.any(QueryCommand));
    });

    it("should return null if data is older than 30 minutes", async () => {
      const oldDate = new Date(Date.now() - 31 * 60 * 1000); // 31 minutos atrás
      const oldData = {
        pk: "CHARACTER#LukeSkywalker",
        sk: "FUSION#" + oldDate.toISOString(),
        type: "FUSION",
        characterName: "Luke Skywalker",
        data: { character: { name: "Luke" } },
        createdAt: oldDate.toISOString(),
        ttl: Math.floor(oldDate.getTime() / 1000) + 1800,
      };

      mockSend.mockResolvedValue({
        Items: [oldData],
      });

      const result = await repository.getCachedFusion("Luke Skywalker");

      expect(result).toBeNull();
    });
  });

  describe("saveCustomData", () => {
    it("should save custom data and return an ID", async () => {
      mockSend.mockResolvedValue({});
      const customData = { name: "Test", value: 123 };

      const id = await repository.saveCustomData(customData);

      expect(id).toBeDefined();
      expect(typeof id).toBe("string");
      expect(mockSend).toHaveBeenCalledWith(expect.any(PutCommand));
    });
  });
});
