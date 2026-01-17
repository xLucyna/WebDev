const sqlite3 = require('sqlite3').verbose();

// tworzy plik database.db (jeśli nie istnieje)
const db = new sqlite3.Database('./database.db', (err) => {
  if (err) {
    console.error('Błąd połączenia z bazą', err.message);
  } else {
    console.log('Połączono z SQLite');
  }
});

// tworzymy tabelę users
db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
  )
`);

// tworzymy tabelę tasks (zadania)
db.run(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    completed INTEGER DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id)
  )
`);

module.exports = db;