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

    // Identify the authenticated user or public client.
    const userId: string =
      res.locals.user?.id ?? `public:${req.ip ?? "anonymous"}`;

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
      if (existing.expiresAt <= new Date()) {
        await prisma.idempotencyKey.delete({
          where: { id: existing.id },
        });
      } else {
        if (existing.fingerprint !== fingerprint) {
          return next(
            new AppError(
              "This Idempotency-Key was already used for a different request",
              409
            )
          );
        }

        if (existing.status === "PENDING") {
          return next(
            new AppError(
              "A request with this Idempotency-Key is already processing",
              409
            )
          );
        }

        if (
          existing.status === "COMPLETED" &&
          existing.response !== null
        ) {
          res.setHeader("Idempotency-Replayed", "true");

          return res
            .status(existing.statusCode ?? 200)
            .json(JSON.parse(existing.response));
        }
      }
    }

    // Atomically claim the idempotency key.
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

    const originalJson = res.json.bind(res);

    res.json = ((body: unknown) => {
      const statusCode = res.statusCode;

      // Persist successful responses before sending them.
      const saveResponse = async () => {
        try {
          if (statusCode >= 200 && statusCode < 300) {
            await prisma.idempotencyKey.update({
              where: { id: record.id },
              data: {
                status: "COMPLETED",
                response: JSON.stringify(body),
                statusCode,
              },
            });
          } else {
            // Failed requests can be retried with the same key.
            await prisma.idempotencyKey.delete({
              where: { id: record.id },
            });
          }

          return originalJson(body);
        } catch (error) {
          // Prevent permanently stuck PENDING records.
          try {
            await prisma.idempotencyKey.delete({
              where: { id: record.id },
            });
          } catch {
            // Cleanup is best-effort.
          }

          next(error);
          return res;
        }
      };

      void saveResponse();

      return res;
    }) as Response["json"];

    next();
  } catch (error) {
    next(error);
  }
};

export default idempotencyMiddleware;