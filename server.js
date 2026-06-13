const express = require('express');
const path = require('path');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('books.db');

// Create table with status column
db.exec(`
  CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    rating TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Want to read'
  )
`);

// Add status column if it doesn't exist (for existing databases)
try {
  db.exec(`ALTER TABLE books ADD COLUMN status TEXT NOT NULL DEFAULT 'Want to read'`);
} catch (e) {}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Get all books
app.get('/api/books', (req, res) => {
  const books = db.prepare('SELECT * FROM books').all();
  res.json(books);
});

// Add a new book
app.post('/api/books', (req, res) => {
  const { title, author, rating, status } = req.body;
  const result = db.prepare(
    'INSERT INTO books (title, author, rating, status) VALUES (?, ?, ?, ?)'
  ).run(title, author, rating, status || 'Want to read');
  res.json({ id: result.lastInsertRowid, title, author, rating, status });
});

// Update status
app.patch('/api/books/:id/status', (req, res) => {
  const { status } = req.body;
  db.prepare('UPDATE books SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ success: true });
});

// Delete a book
app.delete('/api/books/:id', (req, res) => {
  db.prepare('DELETE FROM books WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

app.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});