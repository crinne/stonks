import type { StatusCode } from "hono/utils/http-status";
import type { ZodError } from "zod";

export type LogLevel = 'info' | 'warn' | 'error' | 'debug';

export abstract class BaseError extends Error {
    abstract statusCode: StatusCode;

    constructor(
        public message: string,
        public logLevel: LogLevel = 'error',
        public details?: Record<string, any>
    ) {
        super(message);
    }

    abstract serializeErrors(): { message: string; field?: string }[];
}


export class BadRequestError extends BaseError {
    statusCode: StatusCode = 400;
    constructor(message = 'Bad request') {
        super(message);
    }
    serializeErrors() {
        return [{ message: this.message }];
    }
}

export class NotFoundError extends BaseError {
    statusCode: StatusCode = 404;
    constructor(message = 'Route not found') {
        super(message);
    }
    serializeErrors() {
        return [{ message: this.message }];
    }
}

export class RequestValidationError extends BaseError {
    statusCode: StatusCode = 400;

    constructor(public zodError: ZodError) {
        super('Invalid request data');
    }

    serializeErrors() {
        return this.zodError.issues.map((issue) => {
            return {
                field: issue.path.join('.'),
                message: issue.message,
            };
        });
    }
}

export class DatabaseError extends BaseError {
    statusCode: StatusCode = 500;

    constructor(
        originalError: any,
        details?: Record<string, any>
    ) {
        super('Database operation failed', 'error', {
            ...details,
            originalMessage: originalError.message,
        });
    }

    serializeErrors() {
        return [{ message: 'Error communicating with the database.' }];
    }
}