import {
  registerSchema,
  loginSchema,
} from "../src/validators/authValidator.js";

describe("Registration Validation", () => {
  const validData = {
    body: {
      name: "Test User",
      email: "test@example.com",
      password: "Password@123",
    },
  };

  test("should accept valid registration data", () => {
    const result = registerSchema.safeParse(validData);

    expect(result.success).toBe(true);
  });

  test("should reject invalid email", () => {
    const result = registerSchema.safeParse({
      body: {
        ...validData.body,
        email: "invalid-email",
      },
    });

    expect(result.success).toBe(false);
  });

  test("should reject password shorter than 8 characters", () => {
    const result = registerSchema.safeParse({
      body: {
        ...validData.body,
        password: "123",
      },
    });

    expect(result.success).toBe(false);
  });

  test("should reject name shorter than 2 characters", () => {
    const result = registerSchema.safeParse({
      body: {
        ...validData.body,
        name: "A",
      },
    });

    expect(result.success).toBe(false);
  });

  test("should convert email to lowercase", () => {
    const result = registerSchema.safeParse({
      body: {
        ...validData.body,
        email: "TEST@EXAMPLE.COM",
      },
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.body.email).toBe("test@example.com");
    }
  });
});

describe("Login Validation", () => {
  test("should accept valid login data", () => {
    const result = loginSchema.safeParse({
      body: {
        email: "test@example.com",
        password: "Password@123",
      },
    });

    expect(result.success).toBe(true);
  });

  test("should reject empty password", () => {
    const result = loginSchema.safeParse({
      body: {
        email: "test@example.com",
        password: "",
      },
    });

    expect(result.success).toBe(false);
  });

  test("should reject invalid email", () => {
    const result = loginSchema.safeParse({
      body: {
        email: "invalid-email",
        password: "Password@123",
      },
    });

    expect(result.success).toBe(false);
  });
});