const express = require('express');
const path = require('path');
const fs = require('fs').promises;

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'expenses.json');

app.use(express.json());
app.use(express.static(__dirname));

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.get('/api/expenses', async (req, res) => {
  try {
    const items = await readExpenses();
    res.json(items);
  } catch (e) {
    res.status(500).json({ error: e.message || 'Failed to read data' });
  }
});

app.post('/api/expenses', async (req, res) => {
  try {
    const body = req.body || {};
    const id = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2,8)}`;
    const expense = {
      id,
      amount: Number(body.amount),
      category: body.category,
      date: body.date,
      description: (body.description || '').trim(),
      createdAt: new Date().toISOString()
    };
    const items = await readExpenses();
    items.push(expense);
    await writeExpenses(items);
    res.status(201).json(expense);
  } catch (e) {
    res.status(500).json({ error: e.message || 'Failed to save' });
  }
});

app.delete('/api/expenses/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const items = await readExpenses();
    const next = items.filter(e => e.id !== id);
    await writeExpenses(next);
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Failed to delete' });
  }
});

async function readExpenses(){
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch (e) {
    if(e.code === 'ENOENT') return [];
    throw e;
  }
}

async function writeExpenses(items){
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(items, null, 2), 'utf8');
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});


