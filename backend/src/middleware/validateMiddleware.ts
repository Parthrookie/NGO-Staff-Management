import type { Request, Response, NextFunction } from "express";
import type { ZodType } from "zod";
import AppError from "../utils/AppError.js";

const validateMiddleware = (schema: ZodType) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      return next(
        new AppError(
          result.error.issues
            .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
            .join(", "),
          400
        )
      );
    }

    // Store validated and transformed data
    res.locals.validated = result.data;

    next();
  };
};

export default validateMiddleware;