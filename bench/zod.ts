import { z } from 'zod';
const schema = z.object({
  name: z.string().min(3),
  email: z.email(),
  age: z.number().int().min(18)
});
console.log(schema.safeParse({ name: 'Shreyash', email: 'test@example.com', age: 25 }));
