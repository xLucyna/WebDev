const express = require('express');
const app = express();
const port = 3000;

// sqlite i bcrypt
const db = require('./database');
const bcrypt = require('bcrypt');

// backend czyta JSON
app.use(express.json());
//obsługa plików statycznych
const path = require('path');
app.use(express.static(path.join(__dirname, 'frontend')));

// test
//app.get('/', (req, res) => {
// res.send('Backend działa');
//});

app.post('/register', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      error: 'Email i hasło są wymagane'
    });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    db.run(
      'INSERT INTO users (email, password) VALUES (?, ?)',
      [email, hashedPassword],
      function (err) {
        if (err) {
          if (err.message.includes('UNIQUE')) {
            return res.status(409).json({
              error: 'Użytkownik z takim emailem już istnieje'
            });
          }
          return res.status(500).json({ error: 'Błąd serwera' });
        }

        res.status(201).json({
          message: 'Użytkownik zarejestrowany',
          userId: this.lastID
        });
      }
    );
  } catch (err) {
    res.status(500).json({ error: 'Błąd serwera' });
  }
});

app.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      error: 'Email i hasło są wymagane'
    });
  }

  db.get(
    'SELECT * FROM users WHERE email = ?',
    [email],
    async (err, user) => {
      if (err) {
        return res.status(500).json({ error: 'Błąd serwera' });
      }

      if (!user) {
        return res.status(401).json({
          error: 'Nieprawidłowy email lub hasło'
        });
      }

      const isPasswordCorrect = await bcrypt.compare(
        password,
        user.password
      );

      if (!isPasswordCorrect) {
        return res.status(401).json({
          error: 'Nieprawidłowy email lub hasło'
        });
      }

      res.json({
        message: 'Zalogowano pomyślnie',
        userId: user.id
      });
    }
  );
});

// dodawanie zadań
app.post('/tasks', (req, res) => {
  const { userId, title } = req.body;

  if (!userId || !title) {
    return res.status(400).json({
      error: 'userId i title są wymagane'
    });
  }

  db.run(
    'INSERT INTO tasks (user_id, title) VALUES (?, ?)',
    [userId, title],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Błąd serwera' });
      }

      res.status(201).json({
        message: 'Zadanie dodane',
        taskId: this.lastID
      });
    }
  );
});

//pobieranie zadań 

app.get('/tasks/:userId', (req, res) => {
  const userId = req.params.userId;

  db.all(
    'SELECT * FROM tasks WHERE user_id = ?',
    [userId],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Błąd serwera' });
      }

      res.json(rows);
    }
  );
});


//zadanie wykonane
app.put('/tasks/:id', (req, res) => {
  const taskId = req.params.id;

  db.run(
    'UPDATE tasks SET completed = 1 WHERE id = ?',
    [taskId],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Błąd serwera' });
      }

      res.json({ message: 'Zadanie oznaczone jako wykonane' });
    }
  );
});

//usuwanie zadania

app.delete('/tasks/:id', (req, res) => {
  const taskId = req.params.id;

  db.run(
    'DELETE FROM tasks WHERE id = ?',
    [taskId],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Błąd serwera' });
      }

      res.json({ message: 'Zadanie usunięte' });
    }
  );
});

app.listen(port, () => {
  console.log(`Serwer działa na http://localhost:${port}`);
});