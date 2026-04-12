import Joi from 'joi';
const Schema = Joi.object({
  name: Joi.string().min(3).required(),
  email: Joi.string().email().required(),
  age: Joi.number().min(18).required()
});
console.log(Schema.validate({ name: 'Shreyash', email: 'test@example.com', age: 25 }));
