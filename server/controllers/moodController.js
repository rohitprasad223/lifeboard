const db = require('../config/db');

exports.getAll = (req, res) => {
  db.query('SELECT * FROM moods WHERE user_id=? ORDER BY date DESC LIMIT 30',
    [req.user.id], (err, rows) => err ? res.status(500).json({ message: 'DB error' }) : res.json(rows));
};

exports.log = (req, res) => {
  const { mood, note, date } = req.body;
  if (!mood) return res.status(400).json({ message: 'Mood required.' });
  const logDate = date || new Date().toISOString().split('T')[0];
  db.query(`INSERT INTO moods (user_id,mood,note,date) VALUES (?,?,?,?)
    ON DUPLICATE KEY UPDATE mood=VALUES(mood), note=VALUES(note)`,
    [req.user.id, mood, note || '', logDate],
    (err) => err ? res.status(500).json({ message: 'Failed.' }) : res.json({ message: 'Logged.' }));
};

exports.getAverage = (req, res) => {
  db.query(`SELECT ROUND(AVG(mood),1) AS avg_mood, COUNT(*) AS total
    FROM moods WHERE user_id=? AND date>=DATE_SUB(CURDATE(),INTERVAL 30 DAY)`,
    [req.user.id], (err, rows) => err ? res.status(500).json({ message: 'DB error' }) : res.json(rows[0]));
};
