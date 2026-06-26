const router   = require('express').Router();
const ctrl     = require('./user.controller');
const auth     = require('../../middleware/auth.middleware');
const adminOnly = require('../../middleware/role.middleware');

router.post('/register',         ctrl.register);
router.post('/login',            ctrl.login);
router.get('/profile',           auth, ctrl.getProfile);
router.patch('/profile',         auth, ctrl.updateUser);
router.patch('/change-password', auth, ctrl.changePassword);
router.get('/',                  auth, adminOnly, ctrl.getAllUsers);
router.get('/:id',               auth, adminOnly, ctrl.getUserById);
router.delete('/:id',            auth, adminOnly, ctrl.deleteUser);

module.exports = router;
