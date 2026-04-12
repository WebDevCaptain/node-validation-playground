import * as v from 'valibot';
const Schema = v.object({
  name: v.pipe(v.string(), v.minLength(3)),
  email: v.pipe(v.string(), v.email()),
  age: v.pipe(v.number(), v.minValue(18))
});
console.log(v.safeParse(Schema, { name: 'Shreyash', email: 'test@example.com', age: 25 }));
