const router    = require('express').Router();
const ctrl      = require('./review.controller');
const auth      = require('../../middleware/auth.middleware');
const adminOnly = require('../../middleware/role.middleware');

router.get('/',                              ctrl.getAll);
router.get('/destination/:destinationId',    ctrl.getByDestination);
router.get('/:id',                           ctrl.getById);
router.post('/',                             auth, ctrl.create);
router.patch('/:id',                         auth, ctrl.update);
router.delete('/:id',                        auth, ctrl.remove);

module.exports = router;
