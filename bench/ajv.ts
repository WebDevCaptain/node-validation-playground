import { Ajv } from "ajv";
const ajv = new Ajv();
const validate = ajv.compile({
  type: "object",
  properties: {
    name: { type: "string", minLength: 3 },
    email: { type: "string", format: "email" },
    age: { type: "integer", minimum: 18 }
  },
  required: ["name", "email", "age"]
});
console.log(validate({ name: 'Shreyash', email: 'test@example.com', age: 25 }));
