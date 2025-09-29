import { APIGatewayProxyResult } from "aws-lambda";
import { DynamoRepository } from "../repositories/DynamoRepository";
import { withAuth, AuthenticatedEvent } from "../middleware/authMiddleware";
import { logger } from "../utils/logger";

const TABLE_NAME = process.env.TABLE_NAME!;

const getHistoryHandler = async (
  event: AuthenticatedEvent
): Promise<APIGatewayProxyResult> => {
  try {
    const limit = parseInt(event.queryStringParameters?.limit || "20");
    const lastKeyParam = event.queryStringParameters?.lastKey;

    let lastKey;
    if (lastKeyParam) {
      try {
        lastKey = JSON.parse(Buffer.from(lastKeyParam, "base64").toString());
      } catch {
        return {
          statusCode: 400,
          body: JSON.stringify({ message: "Invalid lastKey parameter" }),
        };
      }
    }

    const dynamoRepo = new DynamoRepository(TABLE_NAME);
    const result = await dynamoRepo.getFusionHistory(limit, lastKey);

    const encodedLastKey = result.lastKey
      ? Buffer.from(JSON.stringify(result.lastKey)).toString("base64")
      : null;

    logger.info("History retrieved", {
      user: event.email,
      count: result.items.length,
    });

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: "History retrieved successfully",
        requestedBy: event.email,
        count: result.items.length,
        items: result.items,
        nextPageKey: encodedLastKey,
      }),
    };
  } catch (error: any) {
    logger.error("Error in GetHistory handler", { error, event });

    return {
      statusCode: 500,
      body: JSON.stringify({
        message: "Internal server error",
        error: error.message,
      }),
    };
  }
};

export const handler = withAuth(getHistoryHandler);
