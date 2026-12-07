
'use strict';

const express = require('express');
const { currentUser } = require('./auth.js');
const { notesPage, notePage } = require('./views.js');

const router = express.Router();

// Display all notes
router.get('/', (req, res) => {
  const db = req.app.locals.db;
  const notes = db
    .prepare('SELECT * FROM notes ORDER BY id DESC')
    .all();

  res.send(notesPage(notes, currentUser(req)));
});

// Create a note through the web interface
router.post('/notes', (req, res) => {
  const user = currentUser(req);

  if (!user) {
    return res.status(401).send('Sign in first.');
  }

  const { title = '', body = '' } = req.body || {};

  if (typeof title !== 'string' || !title.trim()) {
    return res.status(400).send('A note needs a title.');
  }

  if (title.length > 120) {
    return res.status(400).send('Title must not exceed 120 characters.');
  }

  req.app.locals.db
    .prepare('INSERT INTO notes (author, title, body) VALUES (?, ?, ?)')
    .run(user.username, title, body);

  res.redirect('/');
});

// Display one note
router.get('/notes/:id', (req, res) => {
  const note = req.app.locals.db
    .prepare('SELECT * FROM notes WHERE id = ?')
    .get(Number(req.params.id));

  if (!note) {
    return res.status(404).send('No such note.');
  }

  res.send(notePage(note));
});

// JSON API: get all notes
router.get('/api/notes', (req, res) => {
  const notes = req.app.locals.db
    .prepare('SELECT * FROM notes ORDER BY id DESC')
    .all();

  res.json(notes);
});

// JSON API: get one note
router.get('/api/notes/:id', (req, res) => {
  const note = req.app.locals.db
    .prepare('SELECT * FROM notes WHERE id = ?')
    .get(Number(req.params.id));

  if (!note) {
    return res.status(404).json({ error: 'Note not found' });
  }

  res.json(note);
});

// JSON API: create a note
router.post('/api/notes', (req, res) => {
  const { title, body } = req.body || {};

  if (typeof title !== 'string' || !title.trim() ||
      typeof body !== 'string' || !body.trim()) {
    return res.status(400).json({
      error: 'title and body are required'
    });
  }

  if (title.length > 120) {
    return res.status(400).json({
      error: 'Title must not exceed 120 characters'
    });
  }

  const user = currentUser(req);

  if (!user) {
    return res.status(401).json({ error: 'Sign in first.' });
  }

  const result = req.app.locals.db
    .prepare('INSERT INTO notes (author, title, body) VALUES (?, ?, ?)')
    .run(user.username, title, body);

  res.status(201).json({
    id: Number(result.lastInsertRowid),
    title,
    body
  });
});

module.exports = router;

