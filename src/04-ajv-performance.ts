import { Ajv } from "ajv";
import type { JSONSchemaType, Plugin } from "ajv";
import _addFormats from "ajv-formats";

const ajv = new Ajv();
const addFormats = _addFormats as unknown as Plugin<any>;
addFormats(ajv);

// Manual Type Definition
interface MyData {
  foo: number;
  bar?: string;
}

// Strictly typed JSON Schema
const schema: JSONSchemaType<MyData> = {
  type: "object",
  properties: {
    foo: { type: "integer" },
    bar: { type: "string", nullable: true }
  },
  required: ["foo"],
  additionalProperties: false
};

// Compile to a highly optimized JS function
const validate = ajv.compile(schema);

function validateWithAjv(data: any) {
  if (validate(data)) {
    // data is narrowed to MyData here
    console.log("Ajv Success:", data);
  } else {
    console.error("Ajv Error:", validate.errors);
  }
}

console.log("--- Ajv Demo ---");
validateWithAjv({ foo: 1, bar: "abc" });
validateWithAjv({ foo: "not-a-number" });
