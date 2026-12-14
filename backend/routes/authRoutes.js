const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/login', authController.login);
router.post('/logout', authController.logout);

router.put('/change-password', authController.changePassword);
router.post('/reset-password', authController.resetPassword);

router.get('/users', authController.listUsers);
router.post('/users', authController.createAccount);
router.delete('/users/:userID', authController.deleteAccount);

router.put('/users/:userID/role', authController.updatePermissions);

module.exports = router;