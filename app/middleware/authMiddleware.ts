import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import * as jwt from "jsonwebtoken";
import { logger } from "../utils/logger";

const JWT_SECRET =
  process.env.JWT_SECRET || "your-secret-key-change-in-production";

export interface AuthenticatedEvent extends APIGatewayProxyEvent {
  userId?: string;
  email?: string;
}

export const withAuth = (
  handler: (event: AuthenticatedEvent) => Promise<APIGatewayProxyResult>
) => {
  return async (event: AuthenticatedEvent): Promise<APIGatewayProxyResult> => {
    try {
      const authHeader =
        event.headers?.Authorization || event.headers?.authorization;

      if (!authHeader) {
        logger.warn("Missing Authorization header", {
          headers: event.headers,
        });

        return {
          statusCode: 401,
          body: JSON.stringify({
            message: "Missing Authorization header",
            hint: 'Include "Authorization: Bearer <token>" in your request',
          }),
        };
      }

      const parts = authHeader.split(" ");
      if (parts.length !== 2 || parts[0] !== "Bearer") {
        logger.warn("Invalid Authorization format", {
          headers: event.headers,
        });

        return {
          statusCode: 401,
          body: JSON.stringify({
            message: "Invalid Authorization format",
            hint: 'Use format: "Bearer <token>"',
          }),
        };
      }

      const token = parts[1];
      const decoded = jwt.verify(token, JWT_SECRET) as {
        userId: string;
        email: string;
      };
      event.userId = decoded.userId;
      event.email = decoded.email;

      return await handler(event);
    } catch (error: any) {
      logger.error("Authentication error", {
        error,
        headers: event.headers,
      });

      if (error.name === "TokenExpiredError") {
        return {
          statusCode: 401,
          body: JSON.stringify({
            message: "Token expired",
            hint: "Please login again to get a new token",
          }),
        };
      }

      if (error.name === "JsonWebTokenError") {
        return {
          statusCode: 401,
          body: JSON.stringify({
            message: "Invalid token",
            hint: "Token is malformed or tampered",
          }),
        };
      }

      return {
        statusCode: 500,
        body: JSON.stringify({
          message: "Authentication error",
          error: error.message,
        }),
      };
    }
  };
};
