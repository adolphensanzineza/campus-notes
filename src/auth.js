
'use strict';

// Load environment variables from .env before reading SESSION_SECRET.
require('dotenv').config();

const express = require('express');
const jwt = require('jsonwebtoken');
const { md5 } = require('./db.js');
const { loginPage } = require('./views.js');

// Read the JWT signing secret from the environment.
const JWT_SECRET = process.env.SESSION_SECRET;

if (!JWT_SECRET) {
  throw new Error('SESSION_SECRET environment variable is required');
}

const router = express.Router();

router.get('/login', (req, res) => {
  res.send(loginPage(null));
});

router.post('/login', (req, res) => {
  const { username = '', password = '' } = req.body || {};
  const db = req.app.locals.db;

  // Hash the submitted password.
  const hash = md5(password);

  // Parameterized SQL prevents SQL injection.
  const row = db
    .prepare(
      'SELECT * FROM users WHERE username = ? AND password_hash = ?'
    )
    .get(username, hash);

  if (!row) {
    return res.status(401).send(loginPage('Incorrect username or password.'));
  }

  // Create the authenticated session.
  const token = jwt.sign(
    { username: row.username, role: row.role },
    JWT_SECRET
  );

  res.cookie('session', token, {
    httpOnly: true,
    sameSite: 'lax'
  });

  res.redirect('/');
});

router.post('/logout', (req, res) => {
  res.clearCookie('session');
  res.redirect('/');
});

function currentUser(req) {
  const token = req.cookies && req.cookies.session;

  if (!token) return null;

  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

module.exports = { router, currentUser, JWT_SECRET };

