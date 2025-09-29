import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  PutCommand,
  GetCommand,
  QueryCommand,
  ScanCommand,
} from "@aws-sdk/lib-dynamodb";

export type CachedFusionData = {
  pk: string;
  sk: string;
  type: string;
  characterName: string;
  data: any;
  createdAt: string;
  ttl: number;
};

export type CustomData = {
  pk: string;
  sk: string;
  type: string;
  data: any;
  createdAt: string;
};

export class DynamoRepository {
  private docClient: DynamoDBDocumentClient;
  private tableName: string;

  constructor(tableName: string) {
    const client = new DynamoDBClient({});
    this.docClient = DynamoDBDocumentClient.from(client);
    this.tableName = tableName;
  }

  async saveFusionData(characterName: string, fusedData: any): Promise<void> {
    const now = new Date();
    const ttl = Math.floor(now.getTime() / 1000) + 30 * 60;

    const item: CachedFusionData = {
      pk: `CHARACTER#${characterName.replace(/\s+/g, "")}`,
      sk: `FUSION#${now.toISOString()}`,
      type: "FUSION",
      characterName,
      data: fusedData,
      createdAt: now.toISOString(),
      ttl,
    };

    await this.docClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: item,
      })
    );
  }

  async getCachedFusion(characterName: string): Promise<any | null> {
    const pk = `CHARACTER#${characterName.replace(/\s+/g, "")}`;

    const result = await this.docClient.send(
      new QueryCommand({
        TableName: this.tableName,
        KeyConditionExpression: "pk = :pk AND begins_with(sk, :sk)",
        ExpressionAttributeValues: {
          ":pk": pk,
          ":sk": "FUSION#",
        },
        ScanIndexForward: false,
        Limit: 1,
      })
    );

    if (!result.Items || result.Items.length === 0) {
      return null;
    }

    const item = result.Items[0] as CachedFusionData;

    const createdAt = new Date(item.createdAt).getTime();
    const now = Date.now();
    const thirtyMinutes = 30 * 60 * 1000;

    if (now - createdAt > thirtyMinutes) {
      return null;
    }

    return item.data;
  }

  async saveCustomData(data: any): Promise<string> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const item: CustomData = {
      pk: `CUSTOM#${id}`,
      sk: `DATA#${now}`,
      type: "CUSTOM",
      data,
      createdAt: now,
    };

    await this.docClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: item,
      })
    );

    return id;
  }

  async getFusionHistory(
    limit = 20,
    lastKey?: any
  ): Promise<{ items: any[]; lastKey?: any }> {
    const params: any = {
      TableName: this.tableName,
      FilterExpression: "#type = :type",
      ExpressionAttributeNames: {
        "#type": "type",
      },
      ExpressionAttributeValues: {
        ":type": "FUSION",
      },
      Limit: limit,
    };

    if (lastKey) {
      params.ExclusiveStartKey = lastKey;
    }

    const result = await this.docClient.send(new ScanCommand(params));

    return {
      items: result.Items || [],
      lastKey: result.LastEvaluatedKey,
    };
  }
}
