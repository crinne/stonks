import type { Context } from 'hono'
import { BaseError, NotFoundError } from '../errors'
import logger from '@/utils/logger'


export const notFoundHandler = (c: Context) => {
  throw new NotFoundError(`Route not found: ${c.req.method} ${c.req.url}`);
};

export const errorHandler = (err: Error, c: Context) => {
  if (err instanceof BaseError) {
    logger.log(
      err.logLevel,
      `Handled Error ${err.constructor.name}: ${err.message}`,
      {
        statusCode: err.statusCode,
        path: c.req.path,
        method: c.req.method,
        details: err.details,
      }
    );

    c.status(err.statusCode);
    return c.json({ errors: err.serializeErrors() });
  }

  logger.error(
    `Unhandled Error ${err.name}: ${err.message}`,
    {
      path: c.req.path,
      method: c.req.method,
      stack: err.stack,
    }
  );

  c.status(500);
  return c.json({
    errors: [{ message: 'An unexpected internal server error occurred.' }],
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });
};
