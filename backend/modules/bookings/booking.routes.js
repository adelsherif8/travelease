const router    = require('express').Router();
const ctrl      = require('./booking.controller');
const auth      = require('../../middleware/auth.middleware');
const adminOnly = require('../../middleware/role.middleware');

router.get('/my',        auth, ctrl.getMyBookings);
router.get('/',          auth, adminOnly, ctrl.getAll);
router.get('/:id',       auth, ctrl.getById);
router.post('/',         auth, ctrl.create);
router.patch('/:id/cancel',  auth, ctrl.cancel);
router.patch('/:id/status',  auth, adminOnly, ctrl.updateStatus);
router.delete('/:id',    auth, adminOnly, ctrl.remove);

module.exports = router;
