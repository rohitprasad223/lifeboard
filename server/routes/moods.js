const router = require('express').Router();
const ctrl = require('../controllers/moodController');
const auth = require('../middleware/auth');
router.get('/', auth, ctrl.getAll);
router.post('/', auth, ctrl.log);
router.get('/average', auth, ctrl.getAverage);
module.exports = router;
