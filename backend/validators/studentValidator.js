// validators/studentValidator.js
const Joi = require('joi');

const createStudentSchema = Joi.object({
  name: Joi.string().min(1).max(255).required(),
  email: Joi.string().email().required(),
  age: Joi.number().integer().min(0).required(),
  marks: Joi.array().items(
    Joi.object({
      subject: Joi.string().required(),
      mark: Joi.number().integer().min(0).max(100).required()
    })
  ).optional()
});

const updateStudentSchema = Joi.object({
  name: Joi.string().min(1).max(255).optional(),
  email: Joi.string().email().optional(),
  age: Joi.number().integer().min(0).optional(),
  marks: Joi.array().items(
    Joi.object({
      subject: Joi.string().required(),
      mark: Joi.number().integer().min(0).max(100).required()
    })
  ).optional()
});

module.exports = { createStudentSchema, updateStudentSchema };
