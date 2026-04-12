import Joi from 'joi';

// Schema Definition
const userJoiSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30).required(),
  email: Joi.string().email().required(),
  birth_year: Joi.number().integer().min(1900).max(2023)
});

// Manual Type Definition (Drift Risk!)
interface User {
  username: string;
  email: string;
  birth_year?: number;
}

function validateWithJoi(data: unknown) {
  const { error, value } = userJoiSchema.validate(data);
  
  if (error) {
    console.error("Joi Error:", error.details.map(d => d.message));
    return;
  }
  
  // 'value' is typed as any unless casted
  const validatedData = value as User;
  console.log("Joi Success:", validatedData);
}

console.log("--- Joi Demo ---");
validateWithJoi({ username: "shreyash", email: "test@example.com", birth_year: 1995 });
validateWithJoi({ username: "sh", email: "invalid-email" });
