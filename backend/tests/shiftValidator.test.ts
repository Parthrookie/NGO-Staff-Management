import {
  createShiftSchema,
  updateShiftSchema,
  getShiftsSchema,
  shiftIdSchema,
} from "../src/validators/shiftValidator.js";

describe("Create Shift Validation", () => {
  const validData = {
    body: {
      userId: "staff123",
      startsAt: "2026-12-18T09:00:00.000Z",
      endsAt: "2026-12-18T17:00:00.000Z",
      breakMinutes: 60,
    },
  };

  test("should accept valid shift data", () => {
    const result = createShiftSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  test("should reject missing staff user ID", () => {
    const result = createShiftSchema.safeParse({
      body: {
        ...validData.body,
        userId: "",
      },
    });

    expect(result.success).toBe(false);
  });

  test("should reject invalid date format", () => {
    const result = createShiftSchema.safeParse({
      body: {
        ...validData.body,
        startsAt: "18-12-2026",
      },
    });

    expect(result.success).toBe(false);
  });

  test("should reject end time before start time", () => {
    const result = createShiftSchema.safeParse({
      body: {
        ...validData.body,
        startsAt: "2026-12-18T17:00:00.000Z",
        endsAt: "2026-12-18T09:00:00.000Z",
      },
    });

    expect(result.success).toBe(false);
  });

  test("should reject negative break minutes", () => {
    const result = createShiftSchema.safeParse({
      body: {
        ...validData.body,
        breakMinutes: -10,
      },
    });

    expect(result.success).toBe(false);
  });

  test("should default break minutes to zero", () => {
    const result = createShiftSchema.safeParse({
      body: {
        userId: "staff123",
        startsAt: validData.body.startsAt,
        endsAt: validData.body.endsAt,
      },
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.body.breakMinutes).toBe(0);
    }
  });
});

describe("Update Shift Validation", () => {
  test("should accept valid shift update", () => {
    const result = updateShiftSchema.safeParse({
      params: { id: "shift123" },
      body: { breakMinutes: 30 },
    });

    expect(result.success).toBe(true);
  });

  test("should reject empty update body", () => {
    const result = updateShiftSchema.safeParse({
      params: { id: "shift123" },
      body: {},
    });

    expect(result.success).toBe(false);
  });

  test("should reject invalid shift status", () => {
    const result = updateShiftSchema.safeParse({
      params: { id: "shift123" },
      body: { status: "INVALID" },
    });

    expect(result.success).toBe(false);
  });

  test("should reject empty shift ID", () => {
    const result = updateShiftSchema.safeParse({
      params: { id: "" },
      body: { breakMinutes: 30 },
    });

    expect(result.success).toBe(false);
  });
});

describe("Get Shifts Validation", () => {
  test("should accept valid filters", () => {
    const result = getShiftsSchema.safeParse({
      query: {
        userId: "staff123",
        status: "SCHEDULED",
        from: "2026-12-18T00:00:00.000Z",
        to: "2026-12-19T00:00:00.000Z",
      },
    });

    expect(result.success).toBe(true);
  });

  test("should reject invalid shift status filter", () => {
    const result = getShiftsSchema.safeParse({
      query: { status: "INVALID" },
    });

    expect(result.success).toBe(false);
  });
});

describe("Shift ID Validation", () => {
  test("should accept valid shift ID", () => {
    const result = shiftIdSchema.safeParse({
      params: { id: "shift123" },
    });

    expect(result.success).toBe(true);
  });

  test("should reject empty shift ID", () => {
    const result = shiftIdSchema.safeParse({
      params: { id: "" },
    });

    expect(result.success).toBe(false);
  });
});