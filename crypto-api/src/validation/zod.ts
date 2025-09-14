import { ZodError, z } from 'zod';
import { RequestValidationError } from '../errors';


export const validate = <T extends z.ZodType>(target: unknown, schema: T): z.infer<T> => {
  try {
    return schema.parse(target);
  } catch (e) {
    if (e instanceof ZodError) {
      throw new RequestValidationError(e);
    }
    throw e;
  }
};
