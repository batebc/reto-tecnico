import { APIGatewayProxyResult } from "aws-lambda";

const SWAGGER_SPEC = {
  openapi: "3.0.0",
  info: {
    title: "Star Wars Fusion API",
    version: "1.0.0",
    description:
      "API that fuses Star Wars character data with real-world weather information",
    contact: {
      name: "API Support",
      email: "support@starwars-api.com",
    },
  },
  servers: [
    {
      url: "https://t9gxgfpdcd.execute-api.us-east-1.amazonaws.com/dev",
      description: "Development server",
    },
  ],
  tags: [
    { name: "Authentication", description: "Login and token management" },
    { name: "Fusion", description: "Character and weather data fusion" },
    { name: "Storage", description: "Custom data storage" },
    { name: "History", description: "Historical data queries" },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      Error: {
        type: "object",
        properties: {
          message: { type: "string" },
          error: { type: "string" },
        },
      },
      Character: {
        type: "object",
        properties: {
          name: { type: "string" },
          height: { type: "string" },
          mass: { type: "string" },
          hairColor: { type: "string" },
          skinColor: { type: "string" },
          eyeColor: { type: "string" },
          birthYear: { type: "string" },
          gender: { type: "string" },
          homeworld: { type: "string" },
          url: { type: "string" },
        },
      },
      Weather: {
        type: "object",
        properties: {
          city: { type: "string" },
          temperature: { type: "number" },
          condition: { type: "string" },
          humidity: { type: "number" },
          description: { type: "string" },
        },
      },
      FusedData: {
        type: "object",
        properties: {
          character: { $ref: "#/components/schemas/Character" },
          planet: {
            type: "object",
            properties: {
              name: { type: "string" },
              climate: { type: "string" },
              terrain: { type: "string" },
              population: { type: "string" },
            },
          },
          weather: { $ref: "#/components/schemas/Weather" },
          fusedAt: { type: "string", format: "date-time" },
        },
      },
    },
  },
  paths: {
    "/login": {
      post: {
        tags: ["Authentication"],
        summary: "Login to get JWT token",
        description:
          "Authenticate with email and password to receive a JWT token",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", example: "admin@starwars.com" },
                  password: { type: "string", example: "admin123" },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Login successful",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: { type: "string" },
                    token: { type: "string" },
                    expiresIn: { type: "string" },
                    user: {
                      type: "object",
                      properties: {
                        userId: { type: "string" },
                        email: { type: "string" },
                      },
                    },
                  },
                },
              },
            },
          },
          "401": {
            description: "Invalid credentials",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
              },
            },
          },
        },
      },
    },
    "/fused": {
      get: {
        tags: ["Fusion"],
        summary: "Get fused character and weather data",
        description:
          "Retrieves Star Wars character data and weather for their homeworld. Uses 30-minute cache.",
        parameters: [
          {
            name: "name",
            in: "query",
            required: true,
            schema: { type: "string" },
            example: "Luke",
            description: "Character name to search for",
          },
        ],
        responses: {
          "200": {
            description: "Fused data retrieved successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: { type: "string" },
                    fromCache: { type: "boolean" },
                    data: { $ref: "#/components/schemas/FusedData" },
                  },
                },
              },
            },
          },
          "404": {
            description: "Character not found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
              },
            },
          },
        },
      },
    },
    "/store": {
      post: {
        tags: ["Storage"],
        summary: "Store custom data (Protected)",
        description: "Store custom data in DynamoDB. Requires authentication.",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                example: {
                  name: "My custom note",
                  description: "Some custom data",
                  tags: ["test", "demo"],
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Data stored successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: { type: "string" },
                    id: { type: "string" },
                    createdBy: { type: "string" },
                  },
                },
              },
            },
          },
          "401": {
            description: "Unauthorized - Missing or invalid token",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
              },
            },
          },
        },
      },
    },
    "/history": {
      get: {
        tags: ["History"],
        summary: "Get fusion history (Protected)",
        description:
          "Retrieve paginated history of all fused data queries. Requires authentication.",
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: "limit",
            in: "query",
            schema: { type: "integer", default: 20 },
            description: "Number of items per page",
          },
          {
            name: "lastKey",
            in: "query",
            schema: { type: "string" },
            description: "Base64-encoded pagination key from previous response",
          },
        ],
        responses: {
          "200": {
            description: "History retrieved successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: { type: "string" },
                    requestedBy: { type: "string" },
                    count: { type: "integer" },
                    items: {
                      type: "array",
                      items: { $ref: "#/components/schemas/FusedData" },
                    },
                    nextPageKey: { type: "string", nullable: true },
                  },
                },
              },
            },
          },
          "401": {
            description: "Unauthorized - Missing or invalid token",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
              },
            },
          },
        },
      },
    },
  },
};

export const handler = async (): Promise<APIGatewayProxyResult> => {
  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
    body: JSON.stringify(SWAGGER_SPEC),
  };
};
