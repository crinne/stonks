import { createLogger, format, transports } from 'winston';
import { LOG_LEVEL } from '../config';

const isTest = process.env.NODE_ENV === 'test';

const logFormat = format.printf(({ timestamp, level, message }) => {
  return `${timestamp} [${level.toUpperCase()}]: ${message}`;
});

const logger = createLogger({
  level: isTest ? 'warn' : LOG_LEVEL,
  format: format.combine(
    format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    logFormat
  ),
  transports: isTest
    ? [new transports.Console({ silent: true })]
    : [
      new transports.Console({
        format: format.combine(format.colorize(), format.simple()),
      }),
      new transports.File({ filename: 'logs/error.log', level: 'error' }),
      new transports.File({ filename: 'logs/combined.log' }),
    ],
});

export default logger;
