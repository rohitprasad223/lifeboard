const db = require('../config/db');

exports.getAll = (req, res) => {
  db.query(`SELECT *, ROUND((current_value/target_value)*100,1) AS progress_pct
    FROM goals WHERE user_id=? ORDER BY created_at DESC`,
    [req.user.id], (err, rows) => err ? res.status(500).json({ message: 'DB error' }) : res.json(rows));
};

exports.create = (req, res) => {
  const { title, description, target_value, unit, deadline } = req.body;
  if (!title || !target_value) return res.status(400).json({ message: 'Title and target required.' });
  db.query('INSERT INTO goals (user_id,title,description,target_value,unit,deadline) VALUES (?,?,?,?,?,?)',
    [req.user.id, title, description || '', target_value, unit || '%', deadline || null],
    (err, r) => err ? res.status(500).json({ message: 'Failed.' }) :
      res.status(201).json({ id: r.insertId, message: 'Created.' }));
};

exports.update = (req, res) => {
  const { title, description, target_value, current_value, unit, deadline } = req.body;
  db.query(`UPDATE goals SET
    title=COALESCE(?,title), description=COALESCE(?,description),
    target_value=COALESCE(?,target_value), current_value=COALESCE(?,current_value),
    unit=COALESCE(?,unit), deadline=COALESCE(?,deadline)
    WHERE id=? AND user_id=?`,
    [title, description, target_value, current_value, unit, deadline, req.params.id, req.user.id],
    (err, r) => err ? res.status(500).json({ message: 'Failed.' }) :
      r.affectedRows ? res.json({ message: 'Updated.' }) : res.status(404).json({ message: 'Not found.' }));
};

exports.remove = (req, res) => {
  db.query('DELETE FROM goals WHERE id=? AND user_id=?', [req.params.id, req.user.id],
    (err, r) => err ? res.status(500).json({ message: 'Failed.' }) :
      r.affectedRows ? res.json({ message: 'Deleted.' }) : res.status(404).json({ message: 'Not found.' }));
};
