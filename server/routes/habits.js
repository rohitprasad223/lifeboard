const router = require('express').Router();
const ctrl = require('../controllers/habitController');
const auth = require('../middleware/auth');
router.get('/', auth, ctrl.getAll);
router.post('/', auth, ctrl.create);
router.post('/:id/toggle', auth, ctrl.toggleLog);
router.get('/:id/logs', auth, ctrl.getLogs);
router.delete('/:id', auth, ctrl.remove);
module.exports = router;
