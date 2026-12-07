const path = require('path');
const express = require('express');
const sql = require('mssql');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const app = express();
const port = Number(process.env.PORT) || 3000;
const dbConfig = {
  server: process.env.DB_SERVER,
  port: Number(process.env.DB_PORT || 1433),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  options: { encrypt: true, trustServerCertificate: true }
};
const allowedStatuses = new Set(['Not started', 'In progress', 'Blocked', 'Complete']);
const taskQuery = require('fs').readFileSync(path.join(__dirname, '..', 'db', 'queries.sql'), 'utf8');

app.get('/api/tasks', async (req, res) => {
  const status = req.query.status;
  if (typeof status !== 'undefined' && typeof status !== 'string') {
    return res.status(400).json({ error: 'Choose one valid task status.' });
  }
  if (status && !allowedStatuses.has(status)) {
    return res.status(400).json({ error: 'Choose one valid task status.' });
  }

  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('status', sql.NVarChar(30), status || null)
      .query(taskQuery);
    res.json(result.recordset);
  } catch (error) {
    console.error('Could not load tasks:', error.message);
    res.status(500).json({ error: 'Could not load project tasks. Check the database connection and try again.' });
  }
});

app.use(express.static(path.join(__dirname, '..', 'web')));

app.listen(port, () => {
  console.log(`INFO 474 task tracker is running at http://localhost:${port}`);
});
