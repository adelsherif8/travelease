const router    = require('express').Router();
const ctrl      = require('./payment.controller');
const auth      = require('../../middleware/auth.middleware');
const adminOnly = require('../../middleware/role.middleware');

router.get('/',                      auth, adminOnly, ctrl.getAll);
router.get('/booking/:bookingId',    auth, ctrl.getByBooking);
router.get('/:id',                   auth, ctrl.getById);
router.patch('/:id',                 auth, adminOnly, ctrl.update);
router.delete('/:id',                auth, adminOnly, ctrl.remove);

module.exports = router;
