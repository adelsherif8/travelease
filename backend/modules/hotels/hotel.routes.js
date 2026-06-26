const router    = require('express').Router();
const ctrl      = require('./hotel.controller');
const auth      = require('../../middleware/auth.middleware');
const adminOnly = require('../../middleware/role.middleware');

router.get('/',                            ctrl.getAll);
router.get('/destination/:destinationId',  ctrl.getByDestination);
router.get('/:id',                         ctrl.getById);
router.post('/',                           auth, adminOnly, ctrl.create);
router.patch('/:id',                       auth, adminOnly, ctrl.update);
router.delete('/:id',                      auth, adminOnly, ctrl.remove);

module.exports = router;
