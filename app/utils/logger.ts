type LogLevel = "DEBUG" | "INFO" | "WARN" | "ERROR";

interface LogMetadata {
  [key: string]: any;
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  requestId?: string;
  userId?: string;
  email?: string;
  error?: {
    message: string;
    stack?: string;
    name?: string;
  };
  metadata?: LogMetadata;
}

class Logger {
  private context: LogMetadata = {};

  setContext(context: LogMetadata): void {
    this.context = { ...this.context, ...context };
  }

  clearContext(): void {
    this.context = {};
  }

  private log(level: LogLevel, message: string, metadata?: LogMetadata): void {
    const logEntry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...this.context,
      ...(metadata && { metadata }),
    };

    const logString = JSON.stringify(logEntry);

    switch (level) {
      case "ERROR":
        console.error(logString);
        break;
      case "WARN":
        console.warn(logString);
        break;
      default:
        console.log(logString);
    }
  }

  info(message: string, metadata?: LogMetadata): void {
    this.log("INFO", message, metadata);
  }

  warn(message: string, metadata?: LogMetadata): void {
    this.log("WARN", message, metadata);
  }

  error(
    message: string,
    error?: Error | unknown,
    metadata?: LogMetadata
  ): void {
    const errorMetadata: LogMetadata = { ...metadata };

    if (error instanceof Error) {
      errorMetadata.error = {
        message: error.message,
        name: error.name,
        stack: error.stack,
      };
    } else if (error) {
      errorMetadata.error = { message: String(error) };
    }

    this.log("ERROR", message, errorMetadata);
  }

  debug(message: string, metadata?: LogMetadata): void {
    if (process.env.DEBUG === "true" || process.env.NODE_ENV !== "production") {
      this.log("DEBUG", message, metadata);
    }
  }

  startTimer(label: string): () => void {
    const start = Date.now();
    return () => {
      const duration = Date.now() - start;
      this.info(`${label} completed`, { durationMs: duration });
    };
  }
}

export const logger = new Logger();

export function extractRequestId(event: any): string | undefined {
  return event.requestContext?.requestId;
}

export function setupLogContext(
  event: any,
  additionalContext?: LogMetadata
): void {
  const requestId = extractRequestId(event);
  const context: LogMetadata = {
    ...(requestId && { requestId }),
    ...additionalContext,
  };
  logger.setContext(context);
}
