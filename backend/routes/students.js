// routes/students.js
const express = require('express');
const router = express.Router();
const controller = require('../controllers/studentsController');
const { createStudentSchema, updateStudentSchema } = require('../validators/studentValidator');
const Joi = require('joi');

function validate(schema) {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) return res.status(400).json({ error: error.details.map(d => d.message).join(', ') });
    next();
  };
}

router.post('/', validate(createStudentSchema), controller.createStudent);
router.get('/', controller.listStudents); // supports ?page=1&limit=10
router.get('/:id', controller.getStudentById);
router.put('/:id', validate(updateStudentSchema), controller.updateStudent);
router.delete('/:id', controller.deleteStudent);

module.exports = router;
