const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/login', authController.login);
router.post('/logout', authController.logout);

// Account management routes (Administrator)
router.get('/users', authController.listUsers);
router.post('/users', authController.createAccount);
router.delete('/users/:userID', authController.deleteAccount);

module.exports = router;