import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import * as jwt from "jsonwebtoken";
import * as bcrypt from "bcryptjs";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand } from "@aws-sdk/lib-dynamodb";
import { logger, setupLogContext } from "../utils/logger";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const JWT_SECRET = process.env.JWT_SECRET;
const TABLE_NAME = process.env.TABLE_NAME;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET must be set in environment variables");
}

// Usuarios de desarrollo/testing
// En producción, estos usuarios deberían estar en DynamoDB
const DEV_USERS = [
  {
    userId: "1",
    email: "admin@starwars.com",
    passwordHash:
      "$2b$10$EM26z6FgwxLOZM6MtUoE0eDThzPpfsrNsVVv/dz4ovShUcSxYHTmW", // password: admin123
  },
];

export const handler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  setupLogContext(event);

  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
  };

  try {
    if (!event.body) {
      logger.warn("Login request missing body");
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          message: "Missing request body",
          required: { email: "string", password: "string" },
        }),
      };
    }

    const { email, password } = JSON.parse(event.body);

    if (!email || !password) {
      logger.warn("Login attempt with missing credentials", {
        hasEmail: !!email,
        hasPassword: !!password,
      });
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          message: "Missing email or password",
        }),
      };
    }

    // Validación de formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      logger.warn("Login attempt with invalid email format", {
        emailLength: email.length,
      });
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          message: "Invalid email format",
        }),
      };
    }

    logger.info("Login attempt", { email });

    let user = null;

    // Intentar buscar usuario en DynamoDB primero
    try {
      const endTimer = logger.startTimer("DynamoDB user lookup");
      const result = await docClient.send(
        new GetCommand({
          TableName: TABLE_NAME,
          Key: {
            pk: `USER#${email}`,
            sk: `PROFILE`,
          },
        })
      );
      endTimer();
      user = result.Item;
    } catch (dbError) {
      logger.warn(
        "DB lookup failed, falling back to dev users",
        dbError as Error
      );
    }

    // Fallback a usuarios de desarrollo si no se encuentra en DB
    if (!user) {
      user = DEV_USERS.find((u) => u.email === email);
      if (user) {
        logger.debug("Using dev user for authentication");
      }
    }

    if (!user) {
      // Tiempo constante para evitar timing attacks
      await bcrypt.hash("dummy", 10);
      logger.warn("Login failed - user not found", { email });
      return {
        statusCode: 401,
        headers,
        body: JSON.stringify({
          message: "Invalid credentials",
        }),
      };
    }

    // Verificar password
    const endHashTimer = logger.startTimer("Password verification");
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    endHashTimer();

    if (!isValidPassword) {
      logger.warn("Login failed - invalid password", { email });
      return {
        statusCode: 401,
        headers,
        body: JSON.stringify({
          message: "Invalid credentials",
        }),
      };
    }

    // Generar JWT token
    const token = jwt.sign(
      {
        userId: user.userId,
        email: user.email,
        iat: Math.floor(Date.now() / 1000),
      },
      JWT_SECRET,
      {
        expiresIn: "1h",
        issuer: "starwars-api",
      }
    );

    logger.info("Login successful", {
      email: user.email,
      userId: user.userId,
    });

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        message: "Login successful",
        token,
        expiresIn: 3600,
        user: {
          userId: user.userId,
          email: user.email,
        },
      }),
    };
  } catch (error: any) {
    logger.error("Login error", error);

    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        message: "Internal server error",
      }),
    };
  } finally {
    logger.clearContext();
  }
};
