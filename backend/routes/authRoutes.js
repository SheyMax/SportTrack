const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/login', authController.login);
router.post('/logout', authController.logout);

// Password management routes (Module 1)
router.put('/change-password', authController.changePassword);
router.post('/reset-password', authController.resetPassword);

// Account management routes (Module 2 - Administrator)
router.get('/users', authController.listUsers);
router.post('/users', authController.createAccount);
router.put('/users/:userID/role', authController.updatePermissions);
router.delete('/users/:userID', authController.deleteAccount);

module.exports = router;