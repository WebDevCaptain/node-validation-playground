import * as v from 'valibot';

// Valibot Schema - highly modular/tree-shakeable
const UserSchema = v.object({
  username: v.pipe(v.string(), v.minLength(3)),
  email: v.pipe(v.string(), v.email()),
  // Validation + Transformation
  age: v.pipe(v.number(), v.minValue(18))
});

// Infer Type (Like Zod)
type User = v.InferOutput<typeof UserSchema>;

function validateWithValibot(data: unknown) {
  // safeParse returns a Result object
  const result = v.safeParse(UserSchema, data);
  
  if (!result.success) {
    console.error("Valibot Error:", result.issues.map(i => i.message));
    return;
  }
  
  const validatedData: User = result.output;
  console.log("Valibot Success:", validatedData);
}

console.log("--- Valibot Demo ---");
validateWithValibot({ username: "shreyash", email: "test@example.com", age: 25 });
validateWithValibot({ username: "a", email: "not-an-email", age: 10 });
