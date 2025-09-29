import { APIGatewayProxyResult } from "aws-lambda";
import { DynamoRepository } from "../repositories/DynamoRepository";
import { withAuth, AuthenticatedEvent } from "../middleware/authMiddleware";
import { logger, setupLogContext } from "../utils/logger";

const TABLE_NAME = process.env.TABLE_NAME!;

const postStoreHandler = async (
  event: AuthenticatedEvent
): Promise<APIGatewayProxyResult> => {
  setupLogContext(event, {
    userId: event.userId,
    email: event.email,
  });

  try {
    if (!event.body) {
      logger.warn("Store request missing body");
      return {
        statusCode: 400,
        body: JSON.stringify({ message: "Missing request body" }),
      };
    }

    logger.info("Store request received");

    const data = JSON.parse(event.body);

    const enrichedData = {
      ...data,
      createdBy: event.email,
      userId: event.userId,
    };

    const dynamoRepo = new DynamoRepository(TABLE_NAME);

    const endTimer = logger.startTimer("Save custom data to DynamoDB");
    const id = await dynamoRepo.saveCustomData(enrichedData);
    endTimer();

    logger.info("Custom data stored successfully", {
      dataId: id,
      dataKeys: Object.keys(data),
    });

    return {
      statusCode: 201,
      body: JSON.stringify({
        message: "Data stored successfully",
        id,
        createdBy: event.email,
      }),
    };
  } catch (error: any) {
    logger.error("Error storing custom data", error as Error, {
      bodyLength: event.body?.length,
    });

    return {
      statusCode: 500,
      body: JSON.stringify({
        message: "Internal server error",
        error: error.message,
      }),
    };
  } finally {
    logger.clearContext();
  }
};

export const handler = withAuth(postStoreHandler);
