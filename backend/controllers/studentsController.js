// controllers/studentsController.js
const db = require('../db');

async function createStudent(req, res) {
  const { name, email, age, marks } = req.body;
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    const insertStudentText = `INSERT INTO students (name, email, age) VALUES ($1, $2, $3) RETURNING *`;
    const studentRes = await client.query(insertStudentText, [name, email, age]);
    const student = studentRes.rows[0];

    if (Array.isArray(marks) && marks.length > 0) {
      const insertMarksText = `INSERT INTO marks (student_id, subject, mark) VALUES ${marks.map((_, i) => `($1, $${2+i*2}, $${3+i*2})`).join(', ')} RETURNING *`;
      // build params: [student_id, subject1, mark1, subject2, mark2, ...]
      const params = [student.id];
      marks.forEach(m => { params.push(m.subject, m.mark); });
      await client.query(insertMarksText, params);
    }

    await client.query('COMMIT');
    res.status(201).json({ data: student });
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') {
      return res.status(400).json({ error: 'Email already exists' });
    }
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
}

async function listStudents(req, res) {
  // pagination: page, limit
  const page = Math.max(parseInt(req.query.page || '1', 10), 1);
  const limit = Math.max(parseInt(req.query.limit || '10', 10), 1);
  const offset = (page - 1) * limit;

  try {
    const totalRes = await db.query('SELECT COUNT(*) FROM students');
    const total = parseInt(totalRes.rows[0].count, 10);

    const rowsRes = await db.query('SELECT id, name, email, age FROM students ORDER BY id DESC LIMIT $1 OFFSET $2', [limit, offset]);
    res.json({
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      data: rowsRes.rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function getStudentById(req, res) {
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ error: 'Invalid id' });

  try {
    const studentRes = await db.query('SELECT id, name, email, age FROM students WHERE id = $1', [id]);
    if (studentRes.rowCount === 0) return res.status(404).json({ error: 'Student not found' });

    const marksRes = await db.query('SELECT id, subject, mark FROM marks WHERE student_id = $1 ORDER BY id', [id]);
    res.json({ data: { ...studentRes.rows[0], marks: marksRes.rows } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function updateStudent(req, res) {
  const id = parseInt(req.params.id, 10);
  const { name, email, age, marks } = req.body;
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    // Update fields only if provided
    const fields = [];
    const values = [];
    let idx = 1;
    if (name !== undefined) { fields.push(`name = $${idx++}`); values.push(name); }
    if (email !== undefined) { fields.push(`email = $${idx++}`); values.push(email); }
    if (age !== undefined) { fields.push(`age = $${idx++}`); values.push(age); }

    if (fields.length > 0) {
      const q = `UPDATE students SET ${fields.join(', ')}, updated_at = now() WHERE id = $${idx} RETURNING *`;
      values.push(id);
      const result = await client.query(q, values);
      if (result.rowCount === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({ error: 'Student not found' });
      }
    }

    // If marks provided: strategy — delete existing marks and re-insert (simple)
    if (Array.isArray(marks)) {
      await client.query('DELETE FROM marks WHERE student_id = $1', [id]);
      if (marks.length > 0) {
        const insertMarksText = `INSERT INTO marks (student_id, subject, mark) VALUES ${marks.map((_, i) => `($1, $${2+i*2}, $${3+i*2})`).join(', ')}`;
        const params = [id];
        marks.forEach(m => params.push(m.subject, m.mark));
        await client.query(insertMarksText, params);
      }
    }

    await client.query('COMMIT');
    res.json({ message: 'Updated successfully' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
}

async function deleteStudent(req, res) {
  const id = parseInt(req.params.id, 10);
  try {
    const result = await db.query('DELETE FROM students WHERE id = $1 RETURNING *', [id]);
    if (result.rowCount === 0) return res.status(404).json({ error: 'Student not found' });
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  createStudent,
  listStudents,
  getStudentById,
  updateStudent,
  deleteStudent
};
