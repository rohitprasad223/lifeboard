const db = require('../config/db');

exports.getSummary = (req, res) => {
  const uid = req.user.id;
  const results = {};
  const done = (key, val) => {
    results[key] = val;
    if (Object.keys(results).length === 5) res.json(results);
  };
  db.query(`SELECT COALESCE(SUM(amount),0) AS total FROM expenses
    WHERE user_id=? AND MONTH(date)=MONTH(CURDATE()) AND YEAR(date)=YEAR(CURDATE())`,
    [uid], (e, r) => done('monthly_expenses', r[0].total));
  db.query(`SELECT COUNT(DISTINCT habit_id) AS completed FROM habit_logs
    WHERE completed_date=CURDATE() AND habit_id IN (SELECT id FROM habits WHERE user_id=?)`,
    [uid], (e, r) => done('habits_today', r[0].completed));
  db.query(`SELECT COUNT(*) AS pending FROM tasks WHERE user_id=? AND status='pending'`,
    [uid], (e, r) => done('pending_tasks', r[0].pending));
  db.query(`SELECT ROUND(AVG(mood),1) AS avg FROM moods
    WHERE user_id=? AND date>=DATE_SUB(CURDATE(),INTERVAL 7 DAY)`,
    [uid], (e, r) => done('mood_avg', r[0].avg || 0));
  db.query(`SELECT COALESCE(SUM(hours),0) AS total FROM learning_logs
    WHERE user_id=? AND MONTH(date)=MONTH(CURDATE()) AND YEAR(date)=YEAR(CURDATE())`,
    [uid], (e, r) => done('learning_hours', r[0].total));
};
