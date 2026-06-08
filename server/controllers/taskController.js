const db = require('../config/db');

exports.getAll = (req, res) => {
  const { status } = req.query;
  let q = 'SELECT * FROM tasks WHERE user_id=?', p = [req.user.id];
  if (status) { q += ' AND status=?'; p.push(status); }
  q += ' ORDER BY position, created_at';
  db.query(q, p, (err, rows) => err ? res.status(500).json({ message: 'DB error' }) : res.json(rows));
};

exports.create = (req, res) => {
  const { title, description, priority, due_date } = req.body;
  if (!title) return res.status(400).json({ message: 'Title required.' });
  db.query('INSERT INTO tasks (user_id,title,description,priority,due_date) VALUES (?,?,?,?,?)',
    [req.user.id, title, description || '', priority || 'medium', due_date || null],
    (err, r) => err ? res.status(500).json({ message: 'Failed.' }) :
      res.status(201).json({ id: r.insertId, message: 'Created.' }));
};

exports.update = (req, res) => {
  const { title, description, priority, status, due_date, position } = req.body;
  db.query(`UPDATE tasks SET
    title=COALESCE(?,title), description=COALESCE(?,description),
    priority=COALESCE(?,priority), status=COALESCE(?,status),
    due_date=COALESCE(?,due_date), position=COALESCE(?,position)
    WHERE id=? AND user_id=?`,
    [title, description, priority, status, due_date, position, req.params.id, req.user.id],
    (err, r) => err ? res.status(500).json({ message: 'Failed.' }) :
      r.affectedRows ? res.json({ message: 'Updated.' }) : res.status(404).json({ message: 'Not found.' }));
};

exports.remove = (req, res) => {
  db.query('DELETE FROM tasks WHERE id=? AND user_id=?', [req.params.id, req.user.id],
    (err, r) => err ? res.status(500).json({ message: 'Failed.' }) :
      r.affectedRows ? res.json({ message: 'Deleted.' }) : res.status(404).json({ message: 'Not found.' }));
};
