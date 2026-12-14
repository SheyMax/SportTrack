const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/scheduleController');

router.get('/', scheduleController.listSchedules);
router.get('/:scheduleID', scheduleController.viewSchedule);
router.post('/', scheduleController.createSchedule);
router.delete('/:scheduleID', scheduleController.deleteSchedule);

router.get('/notifications', scheduleController.listNotifications);
router.put('/:scheduleID', scheduleController.modifySchedule);

module.exports = router;