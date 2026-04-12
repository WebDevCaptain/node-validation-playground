import { z } from 'zod';

// Mock DB for demonstration
const existingUsernames = ["shreyash", "admin", "guest"];

const checkUsernameUnique = async (username: string) => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 100));
  return !existingUsernames.includes(username.toLowerCase());
};

// Define Schema with Asynchronous Refinement
const AsyncUserSchema = z.object({
  username: z.string().min(3).refine(async (val) => {
    return await checkUsernameUnique(val);
  }, {
    message: "Username is already taken"
  }),
  email: z.email(),
});

async function registerUser(payload: unknown) {
  console.log(`\nValidating registration for: ${JSON.stringify(payload)}`);
  
  // CRITICAL: Must use .parseAsync() or .safeParseAsync() for async refinements
  const result = await AsyncUserSchema.safeParseAsync(payload);

  if (!result.success) {
    console.error("Validation failed:", z.treeifyError(result.error).properties);
    return;
  }

  console.log("Validation passed! Data:", result.data);
}

async function runDemo() {
  // This should fail (shreyash is taken)
  await registerUser({ username: "shreyash", email: "test@example.com" });

  // This should pass
  await registerUser({ username: "new_user", email: "new@example.com" });
}

runDemo();
