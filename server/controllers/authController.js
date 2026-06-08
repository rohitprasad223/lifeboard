const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const signToken = (user) =>
  jwt.sign({ id: user.id, email: user.email, name: user.name },
    process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

exports.register = async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ message: 'All fields required.' });
  if (password.length < 6)
    return res.status(400).json({ message: 'Password min 6 characters.' });
  db.query('SELECT id FROM users WHERE email=?', [email], async (err, rows) => {
    if (err) return res.status(500).json({ message: 'DB error.' });
    if (rows.length) return res.status(409).json({ message: 'Email already registered.' });
    const hash = await bcrypt.hash(password, 12);
    db.query('INSERT INTO users (name,email,password) VALUES (?,?,?)',
      [name, email, hash], (err, r) => {
        if (err) return res.status(500).json({ message: 'Failed to create user.' });
        const user = { id: r.insertId, email, name };
        res.status(201).json({ token: signToken(user), user: { ...user, avatar: null } });
      });
  });
};

exports.login = (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: 'Email and password required.' });
  db.query('SELECT * FROM users WHERE email=?', [email], async (err, users) => {
    if (err) return res.status(500).json({ message: 'DB error.' });
    if (!users.length) return res.status(401).json({ message: 'Invalid credentials.' });
    const user = users[0];
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials.' });
    res.json({ token: signToken(user), user: { id: user.id, name: user.name, email: user.email, avatar: user.avatar } });
  });
};

exports.getProfile = (req, res) => {
  db.query('SELECT id,name,email,avatar,created_at FROM users WHERE id=?',
    [req.user.id], (err, rows) => {
      if (err) return res.status(500).json({ message: 'DB error.' });
      if (!rows.length) return res.status(404).json({ message: 'Not found.' });
      res.json(rows[0]);
    });
};

exports.updateProfile = async (req, res) => {
  const { name, currentPassword, newPassword } = req.body;
  const avatar = req.file ? req.file.filename : null;
  db.query('SELECT * FROM users WHERE id=?', [req.user.id], async (err, users) => {
    if (err) return res.status(500).json({ message: 'DB error.' });
    const user = users[0];
    let updates = [], values = [];
    if (name)   { updates.push('name=?');   values.push(name); }
    if (avatar) { updates.push('avatar=?'); values.push(avatar); }
    if (currentPassword && newPassword) {
      const ok = await bcrypt.compare(currentPassword, user.password);
      if (!ok) return res.status(400).json({ message: 'Wrong current password.' });
      updates.push('password=?');
      values.push(await bcrypt.hash(newPassword, 12));
    }
    if (!updates.length) return res.status(400).json({ message: 'Nothing to update.' });
    values.push(req.user.id);
    db.query(`UPDATE users SET ${updates.join(',')} WHERE id=?`, values,
      (err) => err ? res.status(500).json({ message: 'Update failed.' }) : res.json({ message: 'Updated.' }));
  });
};
