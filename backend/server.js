// server.js
const express = require('express');
require('dotenv').config();
const studentsRoutes = require('./routes/students');
const path = require('path');

const app = express();
app.use(express.json());
app.use('/api/students', studentsRoutes);

// optional static frontend for quick manual testing
app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
