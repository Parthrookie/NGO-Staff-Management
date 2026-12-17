import {
  clockInSchema,
  clockOutSchema,
  attendanceHistorySchema,
  attendanceIdSchema,
} from "../src/validators/attendanceValidator.js";

describe("Clock-In Validation", () => {
  test("should accept valid clock-in data", () => {
    const result = clockInSchema.safeParse({
      body: {
        shiftId: "shift123",
        notes: "Morning shift",
      },
    });

    expect(result.success).toBe(true);
  });

  test("should accept clock-in without optional fields", () => {
    const result = clockInSchema.safeParse({
      body: {},
    });

    expect(result.success).toBe(true);
  });

  test("should trim whitespace from notes", () => {
    const result = clockInSchema.safeParse({
      body: {
        notes: "  Morning shift  ",
      },
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.body.notes).toBe("Morning shift");
    }
  });

  test("should reject notes longer than 500 characters", () => {
    const result = clockInSchema.safeParse({
      body: {
        notes: "A".repeat(501),
      },
    });

    expect(result.success).toBe(false);
  });
});

describe("Clock-Out Validation", () => {
  test("should accept valid clock-out data", () => {
    const result = clockOutSchema.safeParse({
      body: {
        notes: "Shift completed",
      },
    });

    expect(result.success).toBe(true);
  });

  test("should accept clock-out without notes", () => {
    const result = clockOutSchema.safeParse({
      body: {},
    });

    expect(result.success).toBe(true);
  });

  test("should reject notes longer than 500 characters", () => {
    const result = clockOutSchema.safeParse({
      body: {
        notes: "A".repeat(501),
      },
    });

    expect(result.success).toBe(false);
  });
});

describe("Attendance History Validation", () => {
  test("should accept valid attendance filters", () => {
    const result = attendanceHistorySchema.safeParse({
      query: {
        userId: "staff123",
        from: "2026-12-01T00:00:00.000Z",
        to: "2026-12-31T23:59:59.000Z",
        month: "12",
        year: "2026",
      },
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.query.month).toBe(12);
      expect(result.data.query.year).toBe(2026);
    }
  });

  test("should reject month outside valid range", () => {
    const result = attendanceHistorySchema.safeParse({
      query: { month: "13" },
    });

    expect(result.success).toBe(false);
  });

  test("should reject year outside valid range", () => {
    const result = attendanceHistorySchema.safeParse({
      query: { year: "1999" },
    });

    expect(result.success).toBe(false);
  });

  test("should reject invalid date format", () => {
    const result = attendanceHistorySchema.safeParse({
      query: { from: "invalid-date" },
    });

    expect(result.success).toBe(false);
  });
});

describe("Attendance ID Validation", () => {
  test("should accept valid attendance ID", () => {
    const result = attendanceIdSchema.safeParse({
      params: { id: "attendance123" },
    });

    expect(result.success).toBe(true);
  });

  test("should reject empty attendance ID", () => {
    const result = attendanceIdSchema.safeParse({
      params: { id: "" },
    });

    expect(result.success).toBe(false);
  });
});