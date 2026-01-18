type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogContext {
  [key: string]: unknown;
}

interface Logger {
  debug: (message: string, context?: LogContext) => void;
  info: (message: string, context?: LogContext) => void;
  warn: (message: string, context?: LogContext) => void;
  error: (message: string, context?: LogContext) => void;
  child: (context: LogContext) => Logger;
}

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

function createLogger(name: string, baseContext: LogContext = {}): Logger {
  const isDevelopment = process.env.NODE_ENV !== 'production';
  const minLevel = isDevelopment ? LOG_LEVELS.debug : LOG_LEVELS.info;

  const log = (level: LogLevel, message: string, context?: LogContext) => {
    if (LOG_LEVELS[level] < minLevel) {
      return;
    }

    const timestamp = new Date().toISOString();
    const mergedContext = { ...baseContext, ...context };
    const hasContext = Object.keys(mergedContext).length > 0;

    // eslint-disable-next-line no-console
    const logFn = console[level] ?? console.log;

    if (isDevelopment) {
      if (hasContext) {
        logFn(
          `[${timestamp}] [${name}] ${level.toUpperCase()}: ${message}`,
          mergedContext,
        );
      } else {
        logFn(`[${timestamp}] [${name}] ${level.toUpperCase()}: ${message}`);
      }
    } else {
      // Production: JSON format for log aggregation
      logFn(
        JSON.stringify({
          timestamp,
          name,
          level,
          message,
          ...mergedContext,
        }),
      );
    }
  };

  return {
    debug: (message: string, context?: LogContext) =>
      log('debug', message, context),
    info: (message: string, context?: LogContext) =>
      log('info', message, context),
    warn: (message: string, context?: LogContext) =>
      log('warn', message, context),
    error: (message: string, context?: LogContext) =>
      log('error', message, context),
    child: (childContext: LogContext) =>
      createLogger(name, { ...baseContext, ...childContext }),
  };
}

export const logger = createLogger('frontend');
