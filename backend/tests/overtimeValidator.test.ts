import { overtimeQuerySchema } from "../src/validators/overtimeValidator.js";

describe("Overtime Query Validation", () => {
  const validData = {
    query: {
      userId: "staff123",
      from: "2026-12-01T00:00:00.000Z",
      to: "2027-01-01T00:00:00.000Z",
    },
  };

  test("should accept valid overtime query", () => {
    const result = overtimeQuerySchema.safeParse(validData);

    expect(result.success).toBe(true);
  });

  test("should accept query without optional user ID", () => {
    const result = overtimeQuerySchema.safeParse({
      query: {
        from: validData.query.from,
        to: validData.query.to,
      },
    });

    expect(result.success).toBe(true);
  });

  test("should reject empty user ID", () => {
    const result = overtimeQuerySchema.safeParse({
      query: {
        ...validData.query,
        userId: "",
      },
    });

    expect(result.success).toBe(false);
  });

  test("should reject invalid start date", () => {
    const result = overtimeQuerySchema.safeParse({
      query: {
        ...validData.query,
        from: "invalid-date",
      },
    });

    expect(result.success).toBe(false);
  });

  test("should reject invalid end date", () => {
    const result = overtimeQuerySchema.safeParse({
      query: {
        ...validData.query,
        to: "invalid-date",
      },
    });

    expect(result.success).toBe(false);
  });

  test("should reject end date before start date", () => {
    const result = overtimeQuerySchema.safeParse({
      query: {
        from: "2026-12-20T00:00:00.000Z",
        to: "2026-12-10T00:00:00.000Z",
      },
    });

    expect(result.success).toBe(false);
  });

  test("should reject equal start and end dates", () => {
    const result = overtimeQuerySchema.safeParse({
      query: {
        from: "2026-12-20T00:00:00.000Z",
        to: "2026-12-20T00:00:00.000Z",
      },
    });

    expect(result.success).toBe(false);
  });
});