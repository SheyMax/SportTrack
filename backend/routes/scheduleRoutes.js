const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/scheduleController');

router.get('/', scheduleController.listSchedules);
router.get('/notifications', scheduleController.listNotifications);
router.get('/:scheduleID', scheduleController.viewSchedule);
router.post('/', scheduleController.createSchedule);
router.put('/:scheduleID', scheduleController.modifySchedule);
router.delete('/:scheduleID', scheduleController.deleteSchedule);

module.exports = router;