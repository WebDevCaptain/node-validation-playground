import { z } from 'zod';

// 1. Define the Schema (The Source of Truth)
const UserRegistrationSchema = z.object({
  username: z.string().min(3).max(20),
  // Validation + Transformation: Strip whitespace and lowercase
  email: z.preprocess((val) => (typeof val === 'string' ? val.trim().toLowerCase() : val), z.email()),
  // Transformation: String to Date object
  dateOfBirth: z.string().refine(val => !isNaN(Date.parse(val)), {
    message: "Invalid date format"
  }).transform(val => new Date(val)),
});

// 2. Infer the Type (Zero duplication)
type UserRegistration = z.infer<typeof UserRegistrationSchema>;

// Mock Database
const database = {
  save: async (user: UserRegistration) => {
    console.log("Saving to database:", user);
    return { id: 1, ...user };
  }
};

// 3. The Edge Boundary Handler
async function registerUserHandler(reqBody: unknown) {
  console.log("Received payload:", reqBody);
  
  // .parse() will throw a ZodError if validation fails.
  // .safeParse() returns a Result object (success/error) for functional handling.
  const result = UserRegistrationSchema.safeParse(reqBody);

  if (!result.success) {
    // Return standard HTTP 400 with formatted error details
    console.error("Validation failed:", JSON.stringify(z.treeifyError(result.error), null, 2));
    return { status: 400, errors: z.treeifyError(result.error) };
  }

  // From this line onward, result.data is strictly typed as UserRegistration
  // The email is lowercased, the dateOfBirth is a real Date object.
  const validData = result.data; 
  const savedUser = await database.save(validData);
  console.log("User successfully registered:", savedUser);
  return { status: 201, data: savedUser };
}

// Demo cases
async function runDemo() {
  console.log("--- Case 1: Valid Data ---");
  await registerUserHandler({
    username: "jdoe",
    email: " JohnDoe@Example.Com ",
    dateOfBirth: "1990-01-01"
  });

  console.log("\n--- Case 2: Invalid Email ---");
  await registerUserHandler({
    username: "alice",
    email: "not-an-email",
    dateOfBirth: "1995-05-05"
  });

  console.log("\n--- Case 3: Invalid Date ---");
  await registerUserHandler({
    username: "bob",
    email: "bob@example.com",
    dateOfBirth: "invalid-date"
  });
}

runDemo();
