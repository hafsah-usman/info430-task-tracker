const fs = require('fs');
const path = require('path');
const sql = require('mssql');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const dbConfig = {
  server: process.env.DB_SERVER,
  port: Number(process.env.DB_PORT || 1433),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  options: { encrypt: true, trustServerCertificate: true }
};

const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
const sampleTasks = [
  {
    title: 'Choose a research question and audience',
    status: 'Complete',
    dueDate: '2026-12-08',
    notes: 'Write down the main question the visualization should answer.'
  },
  {
    title: 'Find and evaluate a project dataset',
    status: 'In progress',
    dueDate: '2026-12-10',
    notes: 'Check the source, coverage, and any missing values.'
  },
  {
    title: 'Clean and document the data',
    status: 'Not started',
    dueDate: '2026-12-13',
    notes: 'Keep a short record of important data-cleaning decisions.'
  },
  {
    title: 'Build and critique the first visualization',
    status: 'Blocked',
    dueDate: '2026-12-16',
    notes: 'Pick a chart type after the dataset and question are settled.'
  },
  {
    title: 'Polish the final story and prepare the presentation',
    status: 'Not started',
    dueDate: '2026-12-19',
    notes: 'Add a clear takeaway, labels, and a source note.'
  }
];

async function load() {
  let pool;
  try {
    pool = await sql.connect(dbConfig);
    await pool.request().batch(schema);

    const countResult = await pool.request().query('SELECT COUNT(*) AS taskCount FROM dbo.Tasks;');
    const taskCount = countResult.recordset[0].taskCount;

    if (taskCount === 0) {
      const transaction = new sql.Transaction(pool);
      await transaction.begin();
      try {
        for (const task of sampleTasks) {
          await new sql.Request(transaction)
            .input('title', sql.NVarChar(200), task.title)
            .input('status', sql.NVarChar(30), task.status)
            .input('dueDate', sql.Date, new Date(`${task.dueDate}T00:00:00Z`))
            .input('notes', sql.NVarChar(1000), task.notes)
            .query(`
              INSERT INTO dbo.Tasks (Title, Status, DueDate, Notes)
              VALUES (@title, @status, @dueDate, @notes);
            `);
        }
        await transaction.commit();
      } catch (error) {
        await transaction.rollback();
        throw error;
      }
      console.log(`Created dbo.Tasks and added ${sampleTasks.length} sample tasks to ${process.env.DB_NAME}.`);
    } else {
      console.log(`dbo.Tasks already contains ${taskCount} task(s); existing data was left unchanged.`);
    }
  } catch (error) {
    console.error('Could not create or seed dbo.Tasks:', error.message);
    process.exitCode = 1;
  } finally {
    if (pool) await pool.close();
  }
}

load();
