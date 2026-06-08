const db = require('../config/db');

exports.getAll = (req, res) => {
  const { category, from, to } = req.query;
  let q = 'SELECT * FROM expenses WHERE user_id=?', p = [req.user.id];
  if (category) { q += ' AND category=?'; p.push(category); }
  if (from)     { q += ' AND date>=?';    p.push(from); }
  if (to)       { q += ' AND date<=?';    p.push(to); }
  q += ' ORDER BY date DESC LIMIT 100';
  db.query(q, p, (err, rows) => err ? res.status(500).json({ message: 'DB error' }) : res.json(rows));
};

exports.getMonthlySummary = (req, res) => {
  db.query(`SELECT DATE_FORMAT(date,'%Y-%m') AS month, SUM(amount) AS total, COUNT(*) AS count
    FROM expenses WHERE user_id=? AND date>=DATE_SUB(CURDATE(),INTERVAL 6 MONTH)
    GROUP BY month ORDER BY month`,
    [req.user.id], (err, rows) => err ? res.status(500).json({ message: 'DB error' }) : res.json(rows));
};

exports.getCategoryBreakdown = (req, res) => {
  db.query(`SELECT category, SUM(amount) AS total FROM expenses
    WHERE user_id=? AND MONTH(date)=MONTH(CURDATE()) AND YEAR(date)=YEAR(CURDATE())
    GROUP BY category ORDER BY total DESC`,
    [req.user.id], (err, rows) => err ? res.status(500).json({ message: 'DB error' }) : res.json(rows));
};

exports.create = (req, res) => {
  const { amount, category, description, date } = req.body;
  if (!amount || !date) return res.status(400).json({ message: 'Amount and date required.' });
  db.query('INSERT INTO expenses (user_id,amount,category,description,date) VALUES (?,?,?,?,?)',
    [req.user.id, amount, category || 'Other', description || '', date],
    (err, r) => err ? res.status(500).json({ message: 'Failed.' }) :
      res.status(201).json({ id: r.insertId, message: 'Added.' }));
};

exports.update = (req, res) => {
  const { amount, category, description, date } = req.body;
  db.query('UPDATE expenses SET amount=?,category=?,description=?,date=? WHERE id=? AND user_id=?',
    [amount, category, description, date, req.params.id, req.user.id],
    (err, r) => err ? res.status(500).json({ message: 'Failed.' }) :
      r.affectedRows ? res.json({ message: 'Updated.' }) : res.status(404).json({ message: 'Not found.' }));
};

exports.remove = (req, res) => {
  db.query('DELETE FROM expenses WHERE id=? AND user_id=?', [req.params.id, req.user.id],
    (err, r) => err ? res.status(500).json({ message: 'Failed.' }) :
      r.affectedRows ? res.json({ message: 'Deleted.' }) : res.status(404).json({ message: 'Not found.' }));
};
