const db = require('../config/db');

exports.getAll = (req, res) => {
  db.query('SELECT * FROM learning_logs WHERE user_id=? ORDER BY date DESC LIMIT 50',
    [req.user.id], (err, rows) => err ? res.status(500).json({ message: 'DB error' }) : res.json(rows));
};

exports.getStats = (req, res) => {
  db.query(`SELECT topic, SUM(hours) AS total_hours, MAX(progress) AS progress
    FROM learning_logs WHERE user_id=? GROUP BY topic ORDER BY total_hours DESC`,
    [req.user.id], (err, rows) => err ? res.status(500).json({ message: 'DB error' }) : res.json(rows));
};

exports.create = (req, res) => {
  const { topic, hours, progress, notes, date } = req.body;
  if (!topic || !hours) return res.status(400).json({ message: 'Topic and hours required.' });
  db.query('INSERT INTO learning_logs (user_id,topic,hours,progress,notes,date) VALUES (?,?,?,?,?,?)',
    [req.user.id, topic, hours, progress || 0, notes || '', date || new Date().toISOString().split('T')[0]],
    (err, r) => err ? res.status(500).json({ message: 'Failed.' }) :
      res.status(201).json({ id: r.insertId, message: 'Added.' }));
};

exports.update = (req, res) => {
  const { topic, hours, progress, notes } = req.body;
  db.query(`UPDATE learning_logs SET topic=COALESCE(?,topic), hours=COALESCE(?,hours),
    progress=COALESCE(?,progress), notes=COALESCE(?,notes) WHERE id=? AND user_id=?`,
    [topic, hours, progress, notes, req.params.id, req.user.id],
    (err, r) => err ? res.status(500).json({ message: 'Failed.' }) :
      r.affectedRows ? res.json({ message: 'Updated.' }) : res.status(404).json({ message: 'Not found.' }));
};

exports.remove = (req, res) => {
  db.query('DELETE FROM learning_logs WHERE id=? AND user_id=?', [req.params.id, req.user.id],
    (err, r) => err ? res.status(500).json({ message: 'Failed.' }) :
      r.affectedRows ? res.json({ message: 'Deleted.' }) : res.status(404).json({ message: 'Not found.' }));
};
