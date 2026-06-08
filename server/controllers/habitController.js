const db = require('../config/db');

exports.getAll = (req, res) => {
  db.query(`SELECT h.*,
    (SELECT COUNT(*) FROM habit_logs hl WHERE hl.habit_id=h.id AND hl.completed_date=CURDATE()) AS done_today,
    (SELECT COUNT(*) FROM habit_logs hl2 WHERE hl2.habit_id=h.id) AS total_completions
    FROM habits h WHERE h.user_id=? ORDER BY h.created_at`,
    [req.user.id], (err, rows) => err ? res.status(500).json({ message: 'DB error' }) : res.json(rows));
};

exports.create = (req, res) => {
  const { title, target_days, color } = req.body;
  if (!title) return res.status(400).json({ message: 'Title required.' });
  db.query('INSERT INTO habits (user_id,title,target_days,color) VALUES (?,?,?,?)',
    [req.user.id, title, target_days || 30, color || '#6366f1'],
    (err, r) => err ? res.status(500).json({ message: 'Failed.' }) :
      res.status(201).json({ id: r.insertId, message: 'Created.' }));
};

exports.toggleLog = (req, res) => {
  const logDate = req.body.date || new Date().toISOString().split('T')[0];
  db.query('SELECT id FROM habit_logs WHERE habit_id=? AND completed_date=?',
    [req.params.id, logDate], (err, rows) => {
      if (err) return res.status(500).json({ message: 'DB error' });
      if (rows.length) {
        db.query('DELETE FROM habit_logs WHERE id=?', [rows[0].id], () => res.json({ status: 'removed' }));
      } else {
        db.query('INSERT INTO habit_logs (habit_id,completed_date) VALUES (?,?)',
          [req.params.id, logDate], () => res.json({ status: 'logged' }));
      }
    });
};

exports.getLogs = (req, res) => {
  db.query('SELECT completed_date FROM habit_logs WHERE habit_id=? ORDER BY completed_date DESC LIMIT 90',
    [req.params.id], (err, rows) => err ? res.status(500).json({ message: 'DB error' }) : res.json(rows));
};

exports.remove = (req, res) => {
  db.query('DELETE FROM habits WHERE id=? AND user_id=?', [req.params.id, req.user.id],
    (err, r) => err ? res.status(500).json({ message: 'Failed.' }) :
      r.affectedRows ? res.json({ message: 'Deleted.' }) : res.status(404).json({ message: 'Not found.' }));
};
