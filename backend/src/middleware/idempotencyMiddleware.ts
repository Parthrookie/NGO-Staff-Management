import type { Request, Response, NextFunction } from "express";
import { createHash } from "crypto";
import prisma from "../config/database.js";
import AppError from "../utils/AppError.js";

const createFingerprint = (req: Request): string => {
  return createHash("sha256")
    .update(
      JSON.stringify({
        method: req.method,
        path: req.originalUrl,
        body: req.body,
      })
    )
    .digest("hex");
};

const idempotencyMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const key = req.headers["idempotency-key"];

    if (typeof key !== "string" || key.length < 8 || key.length > 128) {
      return next(
        new AppError(
          "A valid Idempotency-Key header is required (8–128 characters)",
          400
        )
      );
    }

    // Authenticated user ID, or IP address for public endpoints.
    const userId: string = res.locals.user?.id ?? req.ip ?? "anonymous";

    const fingerprint = createFingerprint(req);

    const existing = await prisma.idempotencyKey.findUnique({
      where: {
        userId_key: {
          userId,
          key,
        },
      },
    });

    if (existing) {
      // Remove expired keys so they can be reused.
      if (existing.expiresAt <= new Date()) {
        await prisma.idempotencyKey.delete({
          where: { id: existing.id },
        });
      } else {
        // Same key, different request.
        if (existing.fingerprint !== fingerprint) {
          return next(
            new AppError(
              "This Idempotency-Key was already used for a different request",
              409
            )
          );
        }

        // Request is still processing.
        if (existing.status === "PENDING") {
          return next(
            new AppError(
              "A request with this Idempotency-Key is already processing",
              409
            )
          );
        }

        // Return the previously saved response.
        if (existing.status === "COMPLETED" && existing.response) {
          res.setHeader("Idempotency-Replayed", "true");

          return res
            .status(existing.statusCode ?? 200)
            .json(JSON.parse(existing.response));
        }
      }
    }

    // Create a new pending request.
    let record;

    try {
      record = await prisma.idempotencyKey.create({
        data: {
          userId,
          key,
          method: req.method,
          path: req.originalUrl,
          fingerprint,
          status: "PENDING",
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
      });
    } catch (error) {
      // Another simultaneous request may have claimed the same key.
      if ((error as { code?: string }).code === "P2002") {
        return next(
          new AppError(
            "A request with this Idempotency-Key is already processing",
            409
          )
        );
      }

      throw error;
    }

    // Save successful JSON responses before sending them.
    const originalJson = res.json.bind(res);

    res.json = ((body: unknown) => {
      const statusCode = res.statusCode;

      if (statusCode >= 200 && statusCode < 300) {
        prisma.idempotencyKey
          .update({
            where: { id: record.id },
            data: {
              status: "COMPLETED",
              response: JSON.stringify(body),
              statusCode,
            },
          })
          .then(() => originalJson(body))
          .catch((error) => next(error));
      } else {
        // Allow unsuccessful requests to be retried.
        prisma.idempotencyKey
          .delete({ where: { id: record.id } })
          .then(() => originalJson(body))
          .catch((error) => next(error));
      }

      return res;
    }) as Response["json"];

    next();
  } catch (error) {
    next(error);
  }
};

export default idempotencyMiddleware;